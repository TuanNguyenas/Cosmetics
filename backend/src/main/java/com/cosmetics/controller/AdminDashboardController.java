package com.cosmetics.controller;

import com.cosmetics.dto.response.AdminDashboardResponse;
import com.cosmetics.service.AdminDashboardService;
import com.cosmetics.service.ExcelExportService;
import com.cosmetics.service.PdfExportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("${api.prefix}/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminDashboardController {

        private final AdminDashboardService dashboardService;
        private final PdfExportService pdfExportService;
        private final ExcelExportService excelExportService;

        @GetMapping("/dashboard")
        public ResponseEntity<AdminDashboardResponse> getDashboard(
                        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
                        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
                AdminDashboardResponse response = dashboardService.getDashboardStatistics(startDate, endDate);
                return ResponseEntity.ok(response);
        }

        @GetMapping("/reports/export")
        public ResponseEntity<byte[]> exportReport(
                        @RequestParam String format,
                        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
                        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

                byte[] reportData;
                String filename;
                MediaType mediaType;

                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd");
                String dateStr = LocalDate.now().format(formatter);

                if ("pdf".equalsIgnoreCase(format)) {
                        reportData = pdfExportService.generateDashboardReport(startDate, endDate);
                        filename = "dashboard_report_" + dateStr + ".pdf";
                        mediaType = MediaType.APPLICATION_PDF;
                } else if ("excel".equalsIgnoreCase(format)) {
                        reportData = excelExportService.generateDashboardReport(startDate, endDate);
                        filename = "dashboard_report_" + dateStr + ".xlsx";
                        mediaType = MediaType.parseMediaType(
                                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
                } else {
                        return ResponseEntity.badRequest().build();
                }

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(mediaType);
                headers.setContentDispositionFormData("attachment", filename);
                headers.setContentLength(reportData.length);

                return ResponseEntity.ok()
                                .headers(headers)
                                .body(reportData);
        }
}
