package com.cosmetics.enums;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum PaymentMethod {
    CASH_ON_DELIVERY("Trả khi nhận hàng", 0.0),
    E_WALLET("Ví điện tử", 5000.0), // 5,000 VND transaction fee
    BANK_CARD("Thẻ ngân hàng", 10000.0), // 10,000 VND transaction fee
    VNPAY("VNPAY", 8000.0);

    private final String displayName;
    private final Double transactionFee;

    PaymentMethod(String displayName, Double transactionFee) {
        this.displayName = displayName;
        this.transactionFee = transactionFee;
    }

    public String getDisplayName() {
        return displayName;
    }

    public Double getTransactionFee() {
        return transactionFee;
    }

    @JsonCreator
    public static PaymentMethod fromString(String value) {
        if (value == null)
            return null;
        try {
            return PaymentMethod.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Phương thức thanh toán không hợp lệ: " + value);
        }
    }
}