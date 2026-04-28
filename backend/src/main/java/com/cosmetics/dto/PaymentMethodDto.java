package com.cosmetics.dto;

import com.cosmetics.enums.PaymentMethod;
import lombok.Data;

@Data
public class PaymentMethodDto {
    private PaymentMethod method;
    private String displayName;
    private Double transactionFee;
    private String description;

    public PaymentMethodDto(PaymentMethod method) {
        this.method = method;
        this.displayName = method.getDisplayName();
        this.transactionFee = method.getTransactionFee();
        this.description = generateDescription(method);
    }

    private String generateDescription(PaymentMethod method) {
        switch (method) {
            case CASH_ON_DELIVERY:
                return "Thanh toán bằng tiền mặt khi nhận hàng. Không có phí giao dịch.";
            case E_WALLET:
                return "Thanh toán qua ví điện tử (MoMo, ZaloPay, ViettelPay). Phí giao dịch: " + method.getTransactionFee() + " VND.";
            case BANK_CARD:
                return "Thanh toán qua thẻ ngân hàng (Visa, MasterCard, thẻ ATM nội địa). Phí giao dịch: " + method.getTransactionFee() + " VND.";
            default:
                return "Phương thức thanh toán";
        }
    }
}