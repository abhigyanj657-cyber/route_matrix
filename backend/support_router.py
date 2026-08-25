import random
import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
from auth import get_current_user_optional

router = APIRouter(prefix="/api/support", tags=["Support & Dispute Resolution"])

@router.post("/tickets", response_model=schemas.SupportTicketResponse)
def create_ticket(req: schemas.TicketCreateRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == req.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    ticket_no = f"TKT-{random.randint(100000, 999999)}"
    new_ticket = models.SupportTicket(
        ticket_number=ticket_no,
        user_id=req.user_id,
        demand_id=req.demand_id,
        category=req.category,
        priority=req.priority,
        status="OPEN",
        subject=req.subject,
        description=req.description,
        evidence_photos=req.evidence_photos or []
    )
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    # Automatically add initial description as first message in thread
    initial_msg = models.TicketMessage(
        ticket_id=new_ticket.id,
        sender_id=req.user_id,
        sender_role=user.role,
        sender_name=user.name,
        message=req.description,
        attachments=req.evidence_photos or []
    )
    db.add(initial_msg)

    # Add an automated confirmation system response
    system_user = db.query(models.User).filter(models.User.role.in_(["dispatcher", "DISPATCHER"])).first()
    system_sender_id = system_user.id if system_user else req.user_id
    auto_reply = models.TicketMessage(
        ticket_id=new_ticket.id,
        sender_id=system_sender_id,
        sender_role="SUPPORT_AGENT",
        sender_name="Saathi Dispute Resolution Desk",
        message=f"Thank you for contacting LastMileSaathi Support. Ticket #{ticket_no} has been registered under category '{req.category.replace('_', ' ')}' with {req.priority} priority. An assigned logistics operations specialist is reviewing your case."
    )
    db.add(auto_reply)
    db.commit()
    db.refresh(new_ticket)

    return new_ticket

@router.get("/tickets", response_model=List[schemas.SupportTicketResponse])
def get_tickets(user_id: Optional[int] = None, status_filter: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.SupportTicket)
    if user_id:
        query = query.filter(models.SupportTicket.user_id == user_id)
    if status_filter:
        query = query.filter(models.SupportTicket.status == status_filter)
    return query.order_by(models.SupportTicket.id.desc()).all()

@router.get("/tickets/{ticket_id}", response_model=schemas.SupportTicketResponse)
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.query(models.SupportTicket).filter(models.SupportTicket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Support ticket not found")
    return ticket

@router.post("/tickets/{ticket_id}/messages", response_model=schemas.TicketMessageResponse)
def add_ticket_message(
    ticket_id: int,
    req: schemas.TicketMessageCreateRequest,
    sender_id: Optional[int] = None,
    sender_role: Optional[str] = None,
    db: Session = Depends(get_db)
):
    ticket = db.query(models.SupportTicket).filter(models.SupportTicket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    # If sender not passed, default to ticket owner
    s_id = sender_id or ticket.user_id
    sender = db.query(models.User).filter(models.User.id == s_id).first()
    s_role = sender_role or (sender.role if sender else "CONSUMER")
    s_name = sender.name if sender else "User"

    new_msg = models.TicketMessage(
        ticket_id=ticket_id,
        sender_id=s_id,
        sender_role=s_role,
        sender_name=s_name,
        message=req.message,
        attachments=req.attachments or []
    )
    db.add(new_msg)
    ticket.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(new_msg)
    return new_msg

@router.patch("/tickets/{ticket_id}/status", response_model=schemas.SupportTicketResponse)
def update_ticket_status(ticket_id: int, req: schemas.TicketStatusUpdate, db: Session = Depends(get_db)):
    ticket = db.query(models.SupportTicket).filter(models.SupportTicket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    ticket.status = req.status
    ticket.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(ticket)
    return ticket
