package com.cosmetics.service;

import com.cosmetics.dto.response.AdminDashboardResponse;
import com.cosmetics.dto.response.TopProductResponse;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class ExcelExportService {

    private final AdminDashboardService dashboardService;

    public byte[] generateDashboardReport(LocalDate startDate, LocalDate endDate) {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {

            AdminDashboardResponse data = dashboardService.getDashboardStatistics(startDate, endDate);

            // Create Summary Sheet
            Sheet summarySheet = workbook.createSheet("Summary");
            createSummarySheet(summarySheet, data, startDate, endDate);

            // Create Customer Statistics Sheet
            Sheet customerSheet = workbook.createSheet("Customer Statistics");
            createCustomerStatisticsSheet(customerSheet, data);

            // Create Top Products Sheet
            Sheet productsSheet = workbook.createSheet("Top Products");
            createTopProductsSheet(productsSheet, data);

            // Create Monthly Revenue Sheet
            Sheet revenueSheet = workbook.createSheet("Monthly Revenue");
            createMonthlyRevenueSheet(revenueSheet, data);

            // Create Monthly Orders Sheet
            Sheet ordersSheet = workbook.createSheet("Monthly Orders");
            createMonthlyOrdersSheet(ordersSheet, data);

            workbook.write(baos);
            return baos.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Error generating Excel report", e);
        }
    }

    private void createSummarySheet(Sheet sheet, AdminDashboardResponse data, LocalDate startDate, LocalDate endDate) {
        CellStyle headerStyle = sheet.getWorkbook().createCellStyle();
        Font headerFont = sheet.getWorkbook().createFont();
        headerFont.setBold(true);
        headerFont.setFontHeightInPoints((short) 14);
        headerStyle.setFont(headerFont);

        Row titleRow = sheet.createRow(0);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("Dashboard Summary Report");
        titleCell.setCellStyle(headerStyle);

        Row dateRow = sheet.createRow(1);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        String dateRange = String.format("Period: %s to %s",
                startDate != null ? startDate.format(formatter) : "Start",
                endDate != null ? endDate.format(formatter) : "Present");
        dateRow.createCell(0).setCellValue(dateRange);

        sheet.createRow(2);

        CellStyle boldStyle = sheet.getWorkbook().createCellStyle();
        Font boldFont = sheet.getWorkbook().createFont();
        boldFont.setBold(true);
        boldStyle.setFont(boldFont);

        int rowNum = 3;
        createDataRow(sheet, rowNum++, "Total Revenue", String.format("%,.0f VND", data.getTotalRevenue()), boldStyle);
        createDataRow(sheet, rowNum++, "Revenue Today", String.format("%,.0f VND", data.getRevenueToday()), boldStyle);
        createDataRow(sheet, rowNum++, "Total Orders", Long.toString(data.getTotalOrders()), boldStyle);
        createDataRow(sheet, rowNum++, "Average Order Value", String.format("%,.0f VND", data.getAverageOrderValue()),
                boldStyle);
        createDataRow(sheet, rowNum++, "Total Customers", Long.toString(data.getTotalCustomers()), boldStyle);

        sheet.autoSizeColumn(0);
        sheet.autoSizeColumn(1);
    }

    private void createCustomerStatisticsSheet(Sheet sheet, AdminDashboardResponse data) {
        CellStyle boldStyle = sheet.getWorkbook().createCellStyle();
        Font boldFont = sheet.getWorkbook().createFont();
        boldFont.setBold(true);
        boldStyle.setFont(boldFont);

        int rowNum = 0;
        createDataRow(sheet, rowNum++, "Total Customers", data.getCustomerStats().getTotalCustomers().toString(),
                boldStyle);
        createDataRow(sheet, rowNum++, "New Customers This Month",
                data.getCustomerStats().getNewCustomersThisMonth().toString(), boldStyle);
        createDataRow(sheet, rowNum++, "Active Customers", data.getCustomerStats().getActiveCustomers().toString(),
                boldStyle);

        sheet.autoSizeColumn(0);
        sheet.autoSizeColumn(1);
    }

    private void createTopProductsSheet(Sheet sheet, AdminDashboardResponse data) {
        CellStyle headerStyle = sheet.getWorkbook().createCellStyle();
        Font headerFont = sheet.getWorkbook().createFont();
        headerFont.setBold(true);
        headerStyle.setFont(headerFont);
        headerStyle.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
        headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

        Row headerRow = sheet.createRow(0);
        String[] headers = { "Rank", "Product Name", "Quantity Sold", "Total Revenue (VND)" };
        for (int i = 0; i < headers.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(headers[i]);
            cell.setCellStyle(headerStyle);
        }

        int rowNum = 1;
        int rank = 1;
        for (TopProductResponse product : data.getTopProducts()) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(rank++);
            row.createCell(1).setCellValue(product.getProductName());
            row.createCell(2).setCellValue(product.getTotalQuantitySold());
            row.createCell(3).setCellValue(product.getTotalRevenue());
        }

        for (int i = 0; i < headers.length; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void createMonthlyRevenueSheet(Sheet sheet, AdminDashboardResponse data) {
        CellStyle headerStyle = sheet.getWorkbook().createCellStyle();
        Font headerFont = sheet.getWorkbook().createFont();
        headerFont.setBold(true);
        headerStyle.setFont(headerFont);

        Row headerRow = sheet.createRow(0);
        String[] months = { "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" };
        for (int i = 0; i < months.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(months[i]);
            cell.setCellStyle(headerStyle);
        }

        Row dataRow = sheet.createRow(1);
        for (int i = 0; i < data.getMonthlyRevenue().size() && i < 12; i++) {
            dataRow.createCell(i).setCellValue(data.getMonthlyRevenue().get(i));
        }

        for (int i = 0; i < months.length; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void createMonthlyOrdersSheet(Sheet sheet, AdminDashboardResponse data) {
        CellStyle headerStyle = sheet.getWorkbook().createCellStyle();
        Font headerFont = sheet.getWorkbook().createFont();
        headerFont.setBold(true);
        headerStyle.setFont(headerFont);

        Row headerRow = sheet.createRow(0);
        String[] months = { "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" };
        for (int i = 0; i < months.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(months[i]);
            cell.setCellStyle(headerStyle);
        }

        Row dataRow = sheet.createRow(1);
        for (int i = 0; i < data.getMonthlyOrders().size() && i < 12; i++) {
            dataRow.createCell(i).setCellValue(data.getMonthlyOrders().get(i));
        }

        for (int i = 0; i < months.length; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void createDataRow(Sheet sheet, int rowNum, String label, String value, CellStyle labelStyle) {
        Row row = sheet.createRow(rowNum);
        Cell labelCell = row.createCell(0);
        labelCell.setCellValue(label);
        labelCell.setCellStyle(labelStyle);
        row.createCell(1).setCellValue(value);
    }
}
