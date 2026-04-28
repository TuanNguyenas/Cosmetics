package com.cosmetics.service;

import com.cosmetics.dto.response.AdminDashboardResponse;
import com.cosmetics.dto.response.TopProductResponse;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.properties.TextAlignment;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class PdfExportService {

    private final AdminDashboardService dashboardService;

    public byte[] generateDashboardReport(LocalDate startDate, LocalDate endDate) {
        try {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);

            // Add title
            Paragraph title = new Paragraph("Dashboard Report")
                    .setFontSize(20)
                    .setBold()
                    .setTextAlignment(TextAlignment.CENTER);
            document.add(title);

            // Add date range
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            String dateRange = String.format("Period: %s to %s",
                    startDate != null ? startDate.format(formatter) : "Start",
                    endDate != null ? endDate.format(formatter) : "Present");
            document.add(new Paragraph(dateRange).setTextAlignment(TextAlignment.CENTER));
            document.add(new Paragraph("\n"));

            // Fetch dashboard data
            AdminDashboardResponse data = dashboardService.getDashboardStatistics(startDate, endDate);

            // Summary Section
            document.add(new Paragraph("Summary Statistics").setFontSize(16).setBold());
            Table summaryTable = new Table(2);
            summaryTable.addCell(new Cell().add(new Paragraph("Total Revenue")));
            summaryTable.addCell(new Cell().add(new Paragraph(String.format("%,.0f VND", data.getTotalRevenue()))));
            summaryTable.addCell(new Cell().add(new Paragraph("Revenue Today")));
            summaryTable.addCell(new Cell().add(new Paragraph(String.format("%,.0f VND", data.getRevenueToday()))));
            summaryTable.addCell(new Cell().add(new Paragraph("Total Orders")));
            summaryTable.addCell(new Cell().add(new Paragraph(Long.toString(data.getTotalOrders()))));
            summaryTable.addCell(new Cell().add(new Paragraph("Average Order Value")));
            summaryTable
                    .addCell(new Cell().add(new Paragraph(String.format("%,.0f VND", data.getAverageOrderValue()))));
            document.add(summaryTable);
            document.add(new Paragraph("\n"));

            // Customer Statistics
            document.add(new Paragraph("Customer Statistics").setFontSize(16).setBold());
            Table customerTable = new Table(2);
            customerTable.addCell(new Cell().add(new Paragraph("Total Customers")));
            customerTable
                    .addCell(new Cell().add(new Paragraph(data.getCustomerStats().getTotalCustomers().toString())));
            customerTable.addCell(new Cell().add(new Paragraph("New Customers This Month")));
            customerTable.addCell(
                    new Cell().add(new Paragraph(data.getCustomerStats().getNewCustomersThisMonth().toString())));
            customerTable.addCell(new Cell().add(new Paragraph("Active Customers")));
            customerTable
                    .addCell(new Cell().add(new Paragraph(data.getCustomerStats().getActiveCustomers().toString())));
            document.add(customerTable);
            document.add(new Paragraph("\n"));

            // Top Products Section
            if (data.getTopProducts() != null && !data.getTopProducts().isEmpty()) {
                document.add(new Paragraph("Top 10 Products by Revenue").setFontSize(16).setBold());
                Table productsTable = new Table(4);
                productsTable.addHeaderCell(new Cell().add(new Paragraph("Rank").setBold()));
                productsTable.addHeaderCell(new Cell().add(new Paragraph("Product Name").setBold()));
                productsTable.addHeaderCell(new Cell().add(new Paragraph("Quantity Sold").setBold()));
                productsTable.addHeaderCell(new Cell().add(new Paragraph("Total Revenue").setBold()));

                int rank = 1;
                for (TopProductResponse product : data.getTopProducts()) {
                    productsTable.addCell(new Cell().add(new Paragraph(String.valueOf(rank++))));
                    productsTable.addCell(new Cell().add(new Paragraph(product.getProductName())));
                    productsTable.addCell(new Cell().add(new Paragraph(product.getTotalQuantitySold().toString())));
                    productsTable.addCell(
                            new Cell().add(new Paragraph(String.format("%,.0f VND", product.getTotalRevenue()))));
                }
                document.add(productsTable);
            }

            document.close();
            return baos.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Error generating PDF report", e);
        }
    }
}
