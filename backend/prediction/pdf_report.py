"""
PDF report generator for skin analysis results.
"""
import io
from datetime import datetime


def generate_pdf_report(prediction, disease_data, user):
    """Generate a professional PDF medical report."""
    buffer = io.BytesIO()

    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import inch, cm
        from reportlab.lib import colors
        from reportlab.platypus import (
            SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
            HRFlowable, Image as RLImage
        )
        from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=2*cm,
            leftMargin=2*cm,
            topMargin=2*cm,
            bottomMargin=2*cm
        )

        styles = getSampleStyleSheet()
        story = []

        # Colors
        primary_blue = colors.HexColor('#1a6fa8')
        light_blue = colors.HexColor('#e8f4fd')
        dark_text = colors.HexColor('#1a1a2e')
        gray_text = colors.HexColor('#6b7280')
        severity_colors = {
            'high': colors.HexColor('#dc2626'),
            'medium': colors.HexColor('#d97706'),
            'low': colors.HexColor('#16a34a'),
            'unknown': colors.HexColor('#6b7280'),
        }

        # Custom styles
        title_style = ParagraphStyle(
            'Title', parent=styles['Title'],
            fontSize=22, textColor=primary_blue,
            spaceAfter=4, alignment=TA_CENTER
        )
        subtitle_style = ParagraphStyle(
            'Subtitle', parent=styles['Normal'],
            fontSize=11, textColor=gray_text,
            spaceAfter=2, alignment=TA_CENTER
        )
        section_header = ParagraphStyle(
            'SectionHeader', parent=styles['Heading2'],
            fontSize=13, textColor=primary_blue,
            spaceBefore=12, spaceAfter=6
        )
        body_style = ParagraphStyle(
            'Body', parent=styles['Normal'],
            fontSize=10, textColor=dark_text,
            spaceAfter=4, leading=14
        )
        disclaimer_style = ParagraphStyle(
            'Disclaimer', parent=styles['Normal'],
            fontSize=8, textColor=gray_text,
            spaceAfter=4, leading=12
        )

        # Header
        story.append(Paragraph("DermaAI", title_style))
        story.append(Paragraph("Intelligent Skin Analysis Platform", subtitle_style))
        story.append(Paragraph("Medical Analysis Report", subtitle_style))
        story.append(Spacer(1, 0.3*inch))
        story.append(HRFlowable(width="100%", thickness=2, color=primary_blue))
        story.append(Spacer(1, 0.2*inch))

        # Patient & Report Info
        report_date = prediction.created_at.strftime('%B %d, %Y at %I:%M %p UTC')
        info_data = [
            ['Patient Name:', f"{user.first_name} {user.last_name}".strip() or user.username,
             'Report ID:', f"DA-{prediction.id:06d}"],
            ['Username:', user.username,
             'Analysis Date:', report_date],
            ['Email:', user.email,
             'Report Generated:', datetime.now().strftime('%B %d, %Y')],
        ]

        info_table = Table(info_data, colWidths=[3.5*cm, 7*cm, 3.5*cm, 6.5*cm])
        info_table.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (2, 0), (2, -1), 'Helvetica-Bold'),
            ('TEXTCOLOR', (0, 0), (-1, -1), dark_text),
            ('BACKGROUND', (0, 0), (-1, -1), light_blue),
            ('ROWBACKGROUNDS', (0, 0), (-1, -1), [light_blue, colors.white]),
            ('PADDING', (0, 0), (-1, -1), 5),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d1d5db')),
        ]))
        story.append(info_table)
        story.append(Spacer(1, 0.3*inch))

        # Analysis Results
        story.append(Paragraph("Analysis Results", section_header))
        story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#d1d5db')))
        story.append(Spacer(1, 0.1*inch))

        severity = disease_data.get('severity', 'unknown')
        sev_color = severity_colors.get(severity, gray_text)

        result_data = [
            ['Identified Condition', prediction.predicted_class],
            ['Confidence Level', f"{prediction.confidence:.1f}%"],
            ['Severity Assessment', severity.title()],
        ]

        result_table = Table(result_data, colWidths=[6*cm, 14.5*cm])
        result_table.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 11),
            ('FONTSIZE', (1, 0), (1, 0), 16),
            ('TEXTCOLOR', (1, 0), (1, 0), primary_blue),
            ('TEXTCOLOR', (1, 2), (1, 2), sev_color),
            ('BACKGROUND', (0, 0), (0, -1), light_blue),
            ('PADDING', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d1d5db')),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))
        story.append(result_table)
        story.append(Spacer(1, 0.2*inch))

        # Probability Distribution
        story.append(Paragraph("Probability Distribution", section_header))
        prob_data = [['Condition', 'Probability', 'Confidence Bar']]
        sorted_probs = sorted(prediction.probabilities.items(), key=lambda x: x[1], reverse=True)
        for cls, prob in sorted_probs:
            bar = '█' * int(prob / 5) + '░' * (20 - int(prob / 5))
            prob_data.append([cls, f"{prob:.1f}%", bar])

        prob_table = Table(prob_data, colWidths=[7*cm, 3*cm, 10.5*cm])
        prob_table.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('BACKGROUND', (0, 0), (-1, 0), primary_blue),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, light_blue]),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('PADDING', (0, 0), (-1, -1), 5),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#d1d5db')),
            ('FONTNAME', (2, 1), (2, -1), 'Courier'),
            ('TEXTCOLOR', (2, 1), (2, -1), primary_blue),
        ]))
        story.append(prob_table)
        story.append(Spacer(1, 0.2*inch))

        # Clinical Information
        story.append(Paragraph("Clinical Information", section_header))
        story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#d1d5db')))
        story.append(Spacer(1, 0.1*inch))

        story.append(Paragraph("<b>About This Condition</b>", body_style))
        story.append(Paragraph(disease_data.get('description', ''), body_style))
        story.append(Spacer(1, 0.1*inch))

        symptoms = disease_data.get('symptoms', [])
        if symptoms:
            story.append(Paragraph("<b>Common Signs &amp; Symptoms</b>", body_style))
            for symptom in symptoms:
                story.append(Paragraph(f"• {symptom}", body_style))
        story.append(Spacer(1, 0.1*inch))

        story.append(Paragraph("<b>Recommended Action</b>", body_style))
        action_style = ParagraphStyle(
            'Action', parent=body_style,
            textColor=sev_color, fontName='Helvetica-Bold'
        )
        story.append(Paragraph(disease_data.get('action', ''), action_style))
        story.append(Spacer(1, 0.3*inch))

        # Medical Disclaimer
        story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#d1d5db')))
        story.append(Spacer(1, 0.1*inch))
        story.append(Paragraph("⚠ IMPORTANT MEDICAL DISCLAIMER", ParagraphStyle(
            'DisclaimerHeader', parent=disclaimer_style,
            fontName='Helvetica-Bold', fontSize=9,
            textColor=colors.HexColor('#dc2626')
        )))
        disclaimer_text = (
            "This report is generated by an AI-powered skin analysis system and is intended "
            "for informational purposes only. It does NOT constitute a medical diagnosis, "
            "treatment plan, or professional medical advice. This tool should not replace "
            "consultation with a qualified healthcare professional. Always seek the advice of "
            "your physician or a licensed dermatologist regarding any medical conditions. "
            "Reliance on any information provided in this report is solely at your own risk. "
            "DermaAI is not liable for any medical decisions made based on this report."
        )
        story.append(Paragraph(disclaimer_text, disclaimer_style))

        doc.build(story)

    except ImportError:
        # Fallback if reportlab not installed
        buffer.write(b"PDF generation requires reportlab. Install with: pip install reportlab")

    buffer.seek(0)
    return buffer
