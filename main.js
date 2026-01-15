const http = require("http");
const fs = require("fs");
const { program } = require("commander");
const { XMLBuilder } = require("fast-xml-parser");
const url = require("url");

program
  .requiredOption("-i, --input <path>")
  .requiredOption("-h, --host <host>")
  .requiredOption("-p, --port <port>");

program.parse(process.argv);
const options = program.opts();

if (!fs.existsSync(options.input)) {
  console.error("Cannot find input file");
  process.exit(1);
}

const server = http.createServer((req, res) => {
  const query = url.parse(req.url, true).query;

  fs.readFile(options.input, "utf-8", (err, data) => {
    if (err) {
      res.writeHead(500);
      res.end("Error reading file");
      return;
    }

    const passengers = JSON.parse(data);

    let filtered = passengers;

    if (query.survived === "true") {
      filtered = filtered.filter(p => p.Survived == 1);
    }

    const result = filtered.map(p => {
      const passenger = {
        name: p.Name,
        ticket: p.Ticket
      };

      if (query.age === "true") {
        passenger.age = p.Age;
      }

      return passenger;
    });

    const builder = new XMLBuilder({ format: true });
    const xml = builder.build({
      passengers: {
        passenger: result
      }
    });

    res.writeHead(200, { "Content-Type": "application/xml" });
    res.end(xml);
  });
});
server.listen(options.port, options.host, () => {
  console.log(`Server running at http://${options.host}:${options.port}`);
});
