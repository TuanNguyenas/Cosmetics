import React from "react";

export default function HelloWorld() {
  const message = "Hello World!"; // nội dung test frontend

  return (
    <h1
      style={{
        color: "red",
        fontSize: "120px",
        fontWeight: "bold",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "90vh",
        margin: 0,
      }}
    >
      {message}
    </h1>
  );
}
