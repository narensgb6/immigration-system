package com.immigration.controller;

import com.immigration.entity.Payment;
import com.immigration.entity.VisaStatusHistory;
import com.immigration.repository.PaymentRepository;
import com.immigration.repository.VisaCaseRepository;
import com.immigration.repository.VisaStatusHistoryRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentRepository paymentRepo;
    private final VisaCaseRepository visaRepo;
    private final VisaStatusHistoryRepository historyRepo;

    public PaymentController(PaymentRepository paymentRepo, 
                             VisaCaseRepository visaRepo, 
                             VisaStatusHistoryRepository historyRepo) {
        this.paymentRepo = paymentRepo;
        this.visaRepo = visaRepo;
        this.historyRepo = historyRepo;
    }

    @PostMapping("/process")
    public Payment processPayment(@RequestBody Payment payment) {
        // In a real system, we'd integrate with Stripe/PayPal here
        payment.setStatus("SETTLED");
        Payment saved = paymentRepo.save(payment);

        // Update VisaCase stage to Payment Completed
        visaRepo.findByClientEmail(payment.getClientEmail()).ifPresent(v -> {
            v.setStage("Payment Completed");
            visaRepo.save(v);

            // Record history
            VisaStatusHistory h = new VisaStatusHistory();
            h.setVisaCase(v);
            h.setStage("Payment Completed");
            h.setUpdatedBy("Payment Gateway");
            historyRepo.save(h);
        });

        return saved;
    }

    @GetMapping("/status")
    public Map<String, Object> getStatus(@RequestParam("email") String email) {
        return paymentRepo.findFirstByClientEmailOrderByCreatedAtDesc(email)
                .map(p -> {
                    Map<String, Object> map = new java.util.HashMap<>();
                    map.put("status", p.getStatus());
                    map.put("amount", p.getAmount() != null ? p.getAmount() : 0.0);
                    map.put("referenceNumber", p.getTransactionId() != null ? p.getTransactionId() : "PAY-" + p.getId());
                    return map;
                })
                .orElse(Map.of("status", "DUE", "amount", 1500.0, "referenceNumber", "N/A"));
    }
}
