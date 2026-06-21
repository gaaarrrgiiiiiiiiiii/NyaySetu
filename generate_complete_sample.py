import os
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def create_complete_sample_pdf():
    # Ensure directory exists
    os.makedirs("frontend/public/samples", exist_ok=True)
    
    pdf_path = "frontend/public/samples/epf_claim_complete.pdf"
    doc = SimpleDocTemplate(pdf_path, pagesize=letter)
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Heading1'],
        alignment=1, # Center
        spaceAfter=14
    )
    doc_header = ParagraphStyle(
        'DocHeader',
        parent=styles['Heading2'],
        textColor=colors.darkblue,
        spaceBefore=20,
        spaceAfter=10
    )
    
    elements = []
    
    # ---------------------------------------------------------
    # Main Form
    # ---------------------------------------------------------
    elements.append(Paragraph("EMPLOYEES' PROVIDENT FUND ORGANIZATION", title_style))
    elements.append(Paragraph("COMPOSITE CLAIM FORM (AADHAAR) - COMPLETE APPLICATION", styles['Heading2']))
    elements.append(Spacer(1, 12))
    
    elements.append(Paragraph("<b>Purpose:</b> Final Settlement (Form 19) & Pension Withdrawal (Form 10C)", styles['Normal']))
    elements.append(Spacer(1, 12))
    
    elements.append(Paragraph("<b>1. Name of the Member:</b> Rahul Sharma", styles['Normal']))
    elements.append(Paragraph("<b>2. UAN:</b> 100987654321", styles['Normal']))
    elements.append(Paragraph("<b>3. Aadhaar Number:</b> 1234-5678-9012", styles['Normal']))
    elements.append(Paragraph("<b>4. PAN:</b> ABCDE1234F", styles['Normal']))
    elements.append(Paragraph("<b>5. Date of Birth:</b> 15-08-1990", styles['Normal']))
    elements.append(Paragraph("<b>6. Bank Account:</b> 000123456789 (HDFC Bank)", styles['Normal']))
    elements.append(Spacer(1, 12))
    
    elements.append(Paragraph("<b>Declaration:</b>", styles['Heading3']))
    elements.append(Paragraph("I certify that the particulars given are true to the best of my knowledge.", styles['Normal']))
    elements.append(Spacer(1, 24))
    
    elements.append(Paragraph("<b>Signature:</b> <i>Rahul Sharma</i>", styles['Normal']))
    elements.append(Paragraph("<b>Date:</b> 25-10-2023", styles['Normal']))
    
    elements.append(Spacer(1, 40))
    elements.append(HRFlowable(width="100%", thickness=1, color=colors.black))
    elements.append(Spacer(1, 20))
    
    # ---------------------------------------------------------
    # Attachments / Documents
    # ---------------------------------------------------------
    elements.append(Paragraph("ATTACHED DOCUMENTS", title_style))
    
    # 1. Aadhaar Card
    elements.append(Paragraph("Attachment 1: AADHAAR CARD COPY", doc_header))
    elements.append(Paragraph("[SCANNED IMAGE OF AADHAAR CARD]", styles['Normal']))
    elements.append(Paragraph("Name: Rahul Sharma | DOB: 15-08-1990 | Aadhaar: 1234-5678-9012", styles['Normal']))
    elements.append(Spacer(1, 15))
    
    # 2. PAN Card
    elements.append(Paragraph("Attachment 2: PAN CARD COPY", doc_header))
    elements.append(Paragraph("[SCANNED IMAGE OF PAN CARD]", styles['Normal']))
    elements.append(Paragraph("Name: Rahul Sharma | PAN: ABCDE1234F", styles['Normal']))
    elements.append(Spacer(1, 15))
    
    # 3. Bank Passbook / Cancelled Cheque
    elements.append(Paragraph("Attachment 3: CANCELLED CHEQUE", doc_header))
    elements.append(Paragraph("[SCANNED IMAGE OF CANCELLED CHEQUE]", styles['Normal']))
    elements.append(Paragraph("Name: Rahul Sharma | Account: 000123456789 | IFSC: HDFC0001234", styles['Normal']))
    elements.append(Spacer(1, 15))
    
    # 4. UAN Proof
    elements.append(Paragraph("Attachment 4: UAN CARD", doc_header))
    elements.append(Paragraph("[SCANNED IMAGE OF UAN CARD]", styles['Normal']))
    elements.append(Paragraph("UAN: 100987654321 | KYC Status: VERIFIED", styles['Normal']))
    
    doc.build(elements)
    print(f"Created complete sample PDF at {pdf_path}")

if __name__ == "__main__":
    create_complete_sample_pdf()
