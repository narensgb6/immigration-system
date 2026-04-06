package com.immigration.controller;

import com.immigration.dto.VisaApplyRequest;
import com.immigration.entity.VisaCase;
import com.immigration.entity.VisaStatusHistory;
import com.immigration.service.VisaService;

// OpenPDF imports
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.*;
import com.lowagie.text.pdf.draw.LineSeparator;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/visa")
public class VisaController {

    private final VisaService visaService;
    private final com.immigration.repository.VisaCaseRepository repo;

    public VisaController(VisaService visaService,
            com.immigration.repository.VisaCaseRepository repo) {
        this.visaService = visaService;
        this.repo = repo;
    }

    // ── Standard endpoints ──────────────────────────────────────────────
    @PostMapping("/apply")
    public VisaCase apply(@RequestBody VisaApplyRequest req) {
        return visaService.apply(req);
    }

    @GetMapping("/ping")
    public String ping() {
        return "visa ok";
    }

    @PostMapping("/save")
    public VisaCase save(@RequestBody VisaCase input) {
        return visaService.saveOrUpdate(input);
    }

    @GetMapping("/all")
    public List<VisaCase> all() {
        return visaService.findAll();
    }

    @GetMapping("/by-email")
    public ResponseEntity<VisaCase> byEmail(@RequestParam("email") String email) {
        return visaService.findByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @GetMapping("/{id}/history")
    public List<VisaStatusHistory> history(@PathVariable("id") Long id) {
        return visaService.getHistory(id);
    }

    @GetMapping("/analytics/stage-count")
    public ResponseEntity<Map<String, Long>> stageCount() {
        List<Object[]> rows = repo.stageCounts();
        Map<String, Long> map = new LinkedHashMap<>();
        for (Object[] row : rows) {
            String stage = (String) row[0];
            Long count = (Long) row[1];
            map.put(stage == null ? "Unknown" : stage, count);
        }
        return ResponseEntity.ok(map);
    }

    @PostMapping("/{id}/schedule-biometrics")
    public VisaCase scheduleBiometrics(@PathVariable("id") Long id, @RequestBody Map<String, String> payload) {
        return visaService.scheduleBiometrics(id, payload);
    }

    @PostMapping("/{id}/status-update")
    public VisaCase updateStatus(@PathVariable("id") Long id,
            @RequestBody Map<String, String> payload) {
        return visaService.updateStatus(id, payload);
    }

    @PostMapping("/bulk-status-update")
    public List<VisaCase> bulkUpdate(@RequestBody Map<String, Object> payload) {
        @SuppressWarnings("unchecked")
        List<Integer> rawIds = (List<Integer>) payload.get("ids");
        List<Long> ids = rawIds.stream().map(Integer::longValue).toList();
        String stage = (String) payload.get("stage");
        String actorEmail = (String) payload.get("actorEmail");
        return visaService.bulkUpdateStatus(ids, stage, actorEmail);
    }

    // ── Welcome Kit Download — ?format=pdf (default) or ?format=txt ────
    @GetMapping("/download-welcome-kit")
    public ResponseEntity<byte[]> downloadWelcomeKit(
            @RequestParam("email") String email,
            @RequestParam(value = "format", defaultValue = "pdf") String format) {

        String name = email.split("@")[0];
        String verificationCode = "IPS-" + System.currentTimeMillis();
        String today = LocalDate.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy"));

        /* ── Plain-text ───────────────────────────────────────────────── */
        if ("txt".equalsIgnoreCase(format)) {
            String content = "== IMMIGRATIONPRO WELCOME KIT ==\n\n" +
                    "Dear Applicant (" + email + "),\n\n" +
                    "Congratulations! Your visa application has been approved.\n\n" +
                    "NEXT STEPS:\n" +
                    "1. Passport Stamping   - Visit VFS center within 30 days.\n" +
                    "2. Health Insurance    - Ensure global coverage is active.\n" +
                    "3. Housing             - Check corporate housing partners.\n" +
                    "4. Port of Entry       - Carry your COPR / Visa Grant Notice.\n" +
                    "5. Banking             - Open a local bank account before arrival.\n" +
                    "6. Language Support    - Enroll in settlement language classes.\n\n" +
                    "Generated : " + today + "\n" +
                    "Verification: " + verificationCode + "\n";

            return ResponseEntity.ok()
                    .header("Content-Disposition",
                            "attachment; filename=Welcome_Kit_" + name + ".txt")
                    .header("Content-Type", MediaType.TEXT_PLAIN_VALUE)
                    .body(content.getBytes());
        }

        /* ── PDF via OpenPDF ─────────────────────────────────────────── */
        try {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            Document doc = new Document(PageSize.A4, 60, 60, 50, 50);
            PdfWriter.getInstance(doc, baos);
            doc.open();

            // Colours
            Color indigo = new Color(79, 70, 229);
            Color dark = new Color(15, 23, 42);
            Color muted = new Color(100, 116, 139);
            Color green = new Color(16, 185, 129);
            Color lightBg = new Color(248, 250, 252);
            Color bdrClr = new Color(226, 232, 240);

            // Fonts (OpenPDF ships Helvetica; no external font needed)
            Font titleFont = new Font(Font.HELVETICA, 22, Font.BOLD, Color.WHITE);
            Font subFont = new Font(Font.HELVETICA, 10, Font.NORMAL, Color.WHITE);
            Font h1 = new Font(Font.HELVETICA, 20, Font.BOLD, indigo);
            Font bodyFont = new Font(Font.HELVETICA, 11, Font.NORMAL, muted);
            Font labelFont = new Font(Font.HELVETICA, 10, Font.BOLD, dark);
            Font valueFont = new Font(Font.HELVETICA, 10, Font.NORMAL, dark);
            Font stepTitle = new Font(Font.HELVETICA, 11, Font.BOLD, dark);
            Font stepBody = new Font(Font.HELVETICA, 10, Font.NORMAL, muted);
            Font sealTitle = new Font(Font.HELVETICA, 11, Font.BOLD, green);
            Font sealBody = new Font(Font.HELVETICA, 9, Font.NORMAL, muted);
            Font footerFont = new Font(Font.HELVETICA, 8, Font.NORMAL, muted);
            Font stepNumFont = new Font(Font.HELVETICA, 13, Font.BOLD, Color.WHITE);

            // ── Header Banner ─────────────────────────────────────────
            PdfPTable header = new PdfPTable(1);
            header.setWidthPercentage(100);
            PdfPCell hCell = new PdfPCell();
            hCell.setBackgroundColor(dark);
            hCell.setPadding(22);
            hCell.setBorder(Rectangle.NO_BORDER);
            hCell.addElement(new Paragraph("IMMIGRATIONPRO", titleFont));
            hCell.addElement(new Paragraph(
                    "Official Welcome Kit  \u2014  Approved Application", subFont));
            header.addCell(hCell);
            doc.add(header);
            doc.add(new Paragraph(" "));

            // ── Congratulations ───────────────────────────────────────
            doc.add(new Paragraph("Congratulations!", h1));
            doc.add(new Paragraph(
                    "Dear " + name + ",\n\n" +
                            "Your immigration application has been approved by the relevant authority. " +
                            "This Welcome Kit outlines your next steps for a smooth relocation.",
                    bodyFont));
            doc.add(new Paragraph(" "));

            // ── Divider ───────────────────────────────────────────────
            addLineSeparator(doc, bdrClr);
            doc.add(new Paragraph(" "));

            // ── Application Summary ───────────────────────────────────
            doc.add(new Paragraph("Application Summary",
                    new Font(Font.HELVETICA, 13, Font.BOLD, dark)));
            doc.add(new Paragraph(" "));

            PdfPTable details = new PdfPTable(2);
            details.setWidthPercentage(100);
            details.setWidths(new float[] { 3, 5 });
            String[][] detailRows = {
                    { "Applicant Email", email },
                    { "Reference Code", verificationCode },
                    { "Issue Date", today },
                    { "Status", "Verified & Approved" },
                    { "Issued By", "ImmigrationPro \u2014 Case Authority" }
            };
            for (String[] row : detailRows) {
                PdfPCell lbl = new PdfPCell(new Phrase(row[0], labelFont));
                lbl.setBackgroundColor(lightBg);
                lbl.setBorderColor(bdrClr);
                lbl.setPadding(8);
                PdfPCell val = new PdfPCell(new Phrase(row[1], valueFont));
                val.setBorderColor(bdrClr);
                val.setPadding(8);
                details.addCell(lbl);
                details.addCell(val);
            }
            doc.add(details);
            doc.add(new Paragraph(" "));

            // ── Next Steps ────────────────────────────────────────────
            addLineSeparator(doc, bdrClr);
            doc.add(new Paragraph(" "));
            doc.add(new Paragraph("Your Next Steps",
                    new Font(Font.HELVETICA, 13, Font.BOLD, dark)));
            doc.add(new Paragraph(" "));

            String[][] steps = {
                    { "1", "Passport Stamping",
                            "Visit your nearest VFS Global center within 30 days to get your visa stamped. Carry your COPR or Visa Grant Notice." },
                    { "2", "Health & Medical Insurance",
                            "Activate international health coverage before travel. Your destination may require proof of insurance at port of entry." },
                    { "3", "Housing Arrangements",
                            "Explore our ImmigrationPro housing partner network for temporary or permanent accommodation at your destination." },
                    { "4", "Port of Entry Preparation",
                            "Print your COPR / Visa Grant Notice and all supporting documents. Keep digital copies on your phone as backup." },
                    { "5", "Banking Setup",
                            "Open a local bank account online before arrival where possible — many countries allow remote setup for new immigrants." },
                    { "6", "Language & Settlement Support",
                            "Enroll in free government settlement programs: LINC (Canada), ESOL (UK), AMEP (Australia) to ease integration." }
            };

            for (String[] step : steps) {
                PdfPTable row = new PdfPTable(2);
                row.setWidthPercentage(100);
                row.setWidths(new float[] { 1, 11 });
                row.setSpacingAfter(6);

                PdfPCell numCell = new PdfPCell(new Phrase(step[0], stepNumFont));
                numCell.setBackgroundColor(indigo);
                numCell.setBorder(Rectangle.NO_BORDER);
                numCell.setPadding(10);
                numCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                numCell.setVerticalAlignment(Element.ALIGN_MIDDLE);

                PdfPCell textCell = new PdfPCell();
                textCell.setBorder(Rectangle.NO_BORDER);
                textCell.setPaddingLeft(12);
                textCell.setPaddingTop(6);
                textCell.setPaddingBottom(6);
                textCell.addElement(new Paragraph(step[1], stepTitle));
                textCell.addElement(new Paragraph(step[2], stepBody));

                row.addCell(numCell);
                row.addCell(textCell);
                doc.add(row);
            }

            // ── Verification Seal ─────────────────────────────────────
            doc.add(new Paragraph(" "));
            addLineSeparator(doc, bdrClr);
            doc.add(new Paragraph(" "));

            PdfPTable seal = new PdfPTable(1);
            seal.setWidthPercentage(100);
            PdfPCell sealCell = new PdfPCell();
            sealCell.setBackgroundColor(new Color(240, 253, 244));
            sealCell.setBorderColor(green);
            sealCell.setPadding(14);
            sealCell.setHorizontalAlignment(Element.ALIGN_CENTER);
            sealCell.addElement(new Paragraph(
                    "\u2713  VERIFIED DOCUMENT", sealTitle));
            sealCell.addElement(new Paragraph(
                    "Verification Code: " + verificationCode, sealBody));
            sealCell.addElement(new Paragraph(
                    "This is an official ImmigrationPro document. " +
                            "Verify authenticity at immigrationpro.com/verify",
                    sealBody));
            seal.addCell(sealCell);
            doc.add(seal);

            // ── Footer ────────────────────────────────────────────────
            doc.add(new Paragraph(" "));
            Paragraph footer = new Paragraph(
                    "\u00a9 2026 ImmigrationPro. All Rights Reserved.  |  support@immigrationpro.com",
                    footerFont);
            footer.setAlignment(Element.ALIGN_CENTER);
            doc.add(footer);

            doc.close();

            return ResponseEntity.ok()
                    .header("Content-Disposition",
                            "attachment; filename=Welcome_Kit_" + name + ".pdf")
                    .header("Content-Type", MediaType.APPLICATION_PDF_VALUE)
                    .body(baos.toByteArray());

        } catch (Exception e) {
            String err = "Welcome Kit for " + email +
                    "\nVerification: " + verificationCode +
                    "\n\nPDF error: " + e.getMessage() +
                    "\n\nUse ?format=txt for a plain-text version.";
            return ResponseEntity.ok()
                    .header("Content-Disposition",
                            "attachment; filename=Welcome_Kit_" + name + "_error.txt")
                    .header("Content-Type", MediaType.TEXT_PLAIN_VALUE)
                    .body(err.getBytes());
        }
    }

    // ── Helper: horizontal rule ─────────────────────────────────────────
    private void addLineSeparator(Document doc, Color color) throws DocumentException {
        LineSeparator ls = new LineSeparator(1f, 100f, color, Element.ALIGN_LEFT, 0);
        doc.add(new Chunk(ls));
    }
}
