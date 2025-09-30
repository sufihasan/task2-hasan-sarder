
import React from "react";
import Hero from "./Hero";
import Contact from "./Contact";

export default function App() {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      padding: "20px",
      fontFamily: "Arial",
      textAlign: "center"
    }}>
      <Hero />
      <h2 style={{ marginTop: "20px" }}>Food Express</h2>
      <p style={{ maxWidth: "800px" }}>Delicious meals delivered fast</p>
      <Contact />
    </div>
  );
}
