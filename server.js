const http = require("http");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

// ===============================
// Put Your Groq API Key Here    =
// ===============================
const GROQ_API_KEY = "YOUR_GROQ_API_KEY";

// ===============================
// Create Server                 =
// ===============================
const server = http.createServer((req, res) => {

    // ===============================
    // GET /                         =
    // Show HTML Page                =
    // ===============================
    if (req.url === "/" && req.method === "GET") {

        const filePath = path.join(__dirname, "random.html");

        fs.readFile(filePath, "utf-8", (err, html) => {

            if (err) {
                res.writeHead(500, {
                    "Content-Type": "text/plain"
                });
                return res.end("Internal Server Error");
            }

            // First time no result
            else {
                const page = html.replace("__RESULT__", "");

                res.writeHead(200, {
                    "Content-Type": "text/html"
                });

                res.end(page);
            }

        });

    }

    // ===============================
    // POST /ai                      =
    // ===============================
    else if (req.url === "/ai" && req.method === "POST") {

        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", async () => {

            try {

                // Read Form Data
                const formData = new URLSearchParams(body);
                const prompt = formData.get("prompt");

                if (!prompt || prompt.trim() === "") {

                    const filePath = path.join(__dirname, "random.html");

                    return fs.readFile(filePath, "utf-8", (err, html) => {

                        if (err) {
                            res.writeHead(500);
                            return res.end("Internal Server Error");
                        }

                        const page = html.replace(
                            "__RESULT__",
                            "Please write a prompt."
                        );

                        res.writeHead(200, {
                            "Content-Type": "text/html"
                        });

                        res.end(page);

                    });

                }

                // ===============================
                // Call Groq API                 =
                // ===============================
                const response = await fetch(
                    "https://api.groq.com/openai/v1/chat/completions",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${GROQ_API_KEY}`
                        },
                        body: JSON.stringify({
                            model: "llama-3.3-70b-versatile",
                            messages: [
                                {
                                    role: "user",
                                    content: prompt
                                }
                            ]
                        })
                    }
                );

                const data = await response.json();

                let result = "No response received.";

                if (
                    data.choices &&
                    data.choices.length > 0 &&
                    data.choices[0].message
                ) {
                    result = data.choices[0].message.content;
                }

                // ===============================
                // Read HTML Again               =
                // Replace __RESULT__            =
                // ===============================
                const filePath = path.join(__dirname, "random.html");

                fs.readFile(filePath, "utf-8", (err, html) => {

                    if (err) {

                        res.writeHead(500, {
                            "Content-Type": "text/plain"
                        });

                        return res.end("Internal Server Error");

                    }

                    const page = html.replace("__RESULT__", result);

                    res.writeHead(200, {
                        "Content-Type": "text/html"
                    });

                    res.end(page);

                });

            } catch (error) {

                console.log(error);

                const filePath = path.join(__dirname, "random.html");

                fs.readFile(filePath, "utf-8", (err, html) => {

                    if (err) {

                        res.writeHead(500, {
                            "Content-Type": "text/plain"
                        });

                        return res.end("Internal Server Error");

                    }

                    const page = html.replace(
                        "__RESULT__",
                        "Something went wrong while calling the AI API."
                    );

                    res.writeHead(200, {
                        "Content-Type": "text/html"
                    });

                    res.end(page);

                });

            }

        });

    }

    // ===============================
    // 404 Route                     =
    // ===============================
    else {

        res.writeHead(404, {
            "Content-Type": "text/plain"
        });

        res.end("404 - Page Not Found");

    }

});

// ===============================
// Start Server                  =
// ===============================
const PORT = 5000;

server.listen(PORT, () => {
    console.log(`Server Running : http://localhost:${PORT}`);
});