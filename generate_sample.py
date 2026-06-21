import os
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet

def create_sample_pdf():
    # Ensure directory exists
    os.makedirs("frontend/public/samples", exist_ok=True)
    
    pdf_path = "frontend/public/samples/epf_claim_sample.pdf"
    doc = SimpleDocTemplate(pdf_path, pagesize=letter)
    styles = getSampleStyleSheet()
    
    elements = []
    
    # Title
    elements.append(Paragraph("EMPLOYEES' PROVIDENT FUND ORGANIZATION", styles['Heading1']))
    elements.append(Paragraph("COMPOSITE CLAIM FORM (AADHAAR)", styles['Heading2']))
    elements.append(Spacer(1, 12))
    
    # Content
    elements.append(Paragraph("Form for Withdrawal of Provident Fund", styles['Normal']))
    elements.append(Spacer(1, 12))
    
    elements.append(Paragraph("1. Name of the Member: Rahul Sharma", styles['Normal']))
    elements.append(Paragraph("2. UAN: 100987654321", styles['Normal']))
    elements.append(Paragraph("3. Aadhaar Number: 1234-5678-9012", styles['Normal']))
    elements.append(Paragraph("4. Date of Birth: 15-08-1990", styles['Normal']))
    elements.append(Spacer(1, 12))
    
    elements.append(Paragraph("Declaration:", styles['Heading3']))
    elements.append(Paragraph("I certify that the particulars given are true to the best of my knowledge.", styles['Normal']))
    elements.append(Spacer(1, 24))
    
    elements.append(Paragraph("Signature: ___________________", styles['Normal']))
    elements.append(Paragraph("Date: 25-10-2023", styles['Normal']))
    
    doc.build(elements)
    print(f"Created sample PDF at {pdf_path}")

if __name__ == "__main__":
    create_sample_pdf()
