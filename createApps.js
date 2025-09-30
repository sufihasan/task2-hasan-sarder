import fs from "fs";
import path from "path";
import csv from "csv-parser";
import { execSync } from "child_process";

const __dirname = path.resolve();

const csvFilePath = path.join(__dirname, "websites.csv");
const appsDir = path.join(__dirname, "apps");
const buildDir = path.join(__dirname, "build");

// Create main directories if not exist
if (!fs.existsSync(appsDir)) fs.mkdirSync(appsDir);
if (!fs.existsSync(buildDir)) fs.mkdirSync(buildDir);

const apps = [];

// Read CSV
fs.createReadStream(csvFilePath)
    .pipe(csv())
    .on("data", (row) => {
        const domain = row.domain;
        const appName = domain.replace(/\./g, "_"); // Folder name safe
        const appPath = path.join(appsDir, appName);
        apps.push({ row, appPath, appName, domain });

        // Delete existing folder if exists to avoid Vite prompt
        if (fs.existsSync(appPath)) {
            console.log(`Removing existing folder: ${appName}`);
            fs.rmSync(appPath, { recursive: true, force: true });
        }

        console.log(`Creating React app for ${row.title}...`);
        execSync(`npm create vite@latest ${appName} -- --template react`, {
            cwd: appsDir,
            stdio: "inherit",
        });
    })
    .on("end", () => {
        console.log("Customizing apps...");

        apps.forEach(({ row, appPath }) => {
            const srcDir = path.join(appPath, "src");

            // Hero.jsx with centered style
            const heroContent = `
import React from "react";

export default function Hero() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "200px", textAlign: "center" }}>
      <h1>Quick delivery service in Dhaka</h1>
    </div>
  );
}
`;
            fs.writeFileSync(path.join(srcDir, "Hero.jsx"), heroContent);

            // Contact.jsx with centered style
            const contactContent = `
import React from "react";

export default function Contact() {
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", marginTop: "20px", textAlign: "center" }}>
      <p>Phone: ${row.phone}</p>
      <p>Address: ${row.address}</p>
    </div>
  );
}
`;
            fs.writeFileSync(path.join(srcDir, "Contact.jsx"), contactContent);

            // App.jsx — UPDATED: center whole page with flex container
            const appJsxContent = `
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
      <h2 style={{ marginTop: "20px" }}>${row.title}</h2>
      <p style={{ maxWidth: "800px" }}>${row.description}</p>
      <Contact />
    </div>
  );
}
`;
            fs.writeFileSync(path.join(srcDir, "App.jsx"), appJsxContent);

            // Install dependencies and build
            console.log(`Installing & building React app for ${row.title}...`);
            execSync(`npm install && npm run build`, {
                cwd: appPath,
                stdio: "inherit",
            });

            // Move build folder to main /build directory
            const appBuildPath = path.join(buildDir, row.domain);
            if (fs.existsSync(appBuildPath))
                fs.rmSync(appBuildPath, { recursive: true, force: true });
            fs.renameSync(path.join(appPath, "dist"), appBuildPath);

            console.log(`Build completed: /build/${row.domain}`);
        });

        console.log("✅ All apps built successfully in /build folder!");
    });
