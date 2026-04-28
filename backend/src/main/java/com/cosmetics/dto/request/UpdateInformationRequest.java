package com.cosmetics.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateInformationRequest {
    private String email;
    private String phone;

    @JsonAlias({ "fName", "fname", "firstName" })
    private String fName;

    @JsonAlias({ "lName", "lname", "lastName" })
    private String lName;
}