import express from "express";
import cors from "cors";
import { db } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

db.serialize(() => {
  db.run("PRAGMA foreign_keys = ON");
});

function ok(res, data = {}) {
  res.json({ ok: true, ...data });
}
function fail(res, e) {
  res.status(500).json({ ok: false, error: String(e?.message || e) });
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

app.get("/api/health", (req, res) => res.json({ ok: true }));

// ===================== BRANCH =====================
app.get("/api/branches", async (req, res) => {
  try {
    const rows = await all("SELECT BranchID, BranchName, City FROM BRANCH ORDER BY BranchID DESC");
    res.json(rows.map(r => ({
      branchId: r.BranchID,
      branchName: r.BranchName,
      city: r.City
    })));
  } catch (e) { fail(res, e); }
});

app.post("/api/branches", async (req, res) => {
  try {
    const { branchName, city } = req.body;
    const r = await run(
      "INSERT INTO BRANCH (BranchName, City) VALUES (?,?)",
      [branchName ?? "", city ?? ""]
    );
    ok(res, { branchId: r.lastID });
  } catch (e) { fail(res, e); }
});

app.put("/api/branches/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { branchName, city } = req.body;
    await run(
      "UPDATE BRANCH SET BranchName=?, City=? WHERE BranchID=?",
      [branchName ?? "", city ?? "", id]
    );
    ok(res);
  } catch (e) { fail(res, e); }
});

app.delete("/api/branches/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await run("DELETE FROM BRANCH WHERE BranchID=?", [id]);
    ok(res);
  } catch (e) { fail(res, e); }
});

// ===================== VEHICLE =====================
app.get("/api/vehicles", async (req, res) => {
  try {
    const { status } = req.query;
    const rows = status
      ? await all("SELECT * FROM VEHICLE WHERE Status=? ORDER BY VehicleID DESC", [status])
      : await all("SELECT * FROM VEHICLE ORDER BY VehicleID DESC");
    res.json(rows.map(v => ({
      vehicleId: v.VehicleID,
      plateNumber: v.PlateNumber,
      category: v.Category,
      status: v.Status,
      branchId: v.BranchID
    })));
  } catch (e) { fail(res, e); }
});

app.post("/api/vehicles", async (req, res) => {
  try {
    const { plateNumber, category, status, branchId } = req.body;
    const r = await run(
      "INSERT INTO VEHICLE (PlateNumber, Category, Status, BranchID) VALUES (?,?,?,?)",
      [plateNumber ?? "", category ?? "", status ?? "available", Number(branchId)]
    );
    ok(res, { vehicleId: r.lastID });
  } catch (e) { fail(res, e); }
});

app.put("/api/vehicles/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { plateNumber, category, status, branchId } = req.body;
    await run(
      "UPDATE VEHICLE SET PlateNumber=?, Category=?, Status=?, BranchID=? WHERE VehicleID=?",
      [plateNumber ?? "", category ?? "", status ?? "available", Number(branchId), id]
    );
    ok(res);
  } catch (e) { fail(res, e); }
});

app.delete("/api/vehicles/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await run("DELETE FROM VEHICLE WHERE VehicleID=?", [id]);
    ok(res);
  } catch (e) { fail(res, e); }
});

// ===================== CUSTOMER =====================
app.get("/api/customers", async (req, res) => {
  try {
    const rows = await all("SELECT CustomerID, FullName, Phone FROM CUSTOMER ORDER BY CustomerID DESC");
    res.json(rows.map(c => ({
      customerId: c.CustomerID,
      fullName: c.FullName,
      phone: c.Phone
    })));
  } catch (e) { fail(res, e); }
});

app.post("/api/customers", async (req, res) => {
  try {
    const { fullName, phone } = req.body;
    const r = await run(
      "INSERT INTO CUSTOMER (FullName, Phone) VALUES (?,?)",
      [fullName ?? "", phone ?? ""]
    );
    ok(res, { customerId: r.lastID });
  } catch (e) { fail(res, e); }
});

app.put("/api/customers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { fullName, phone } = req.body;
    await run(
      "UPDATE CUSTOMER SET FullName=?, Phone=? WHERE CustomerID=?",
      [fullName ?? "", phone ?? "", id]
    );
    ok(res);
  } catch (e) { fail(res, e); }
});

app.delete("/api/customers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await run("DELETE FROM CUSTOMER WHERE CustomerID=?", [id]);
    ok(res);
  } catch (e) { fail(res, e); }
});

// ===================== RESERVATION =====================
app.get("/api/reservations", async (req, res) => {
  try {
    const rows = await all("SELECT * FROM RESERVATION ORDER BY ReservationID DESC");
    res.json(rows.map(r => ({
      reservationId: r.ReservationID,
      startDate: r.StartDate,
      endDate: r.EndDate,
      customerId: r.CustomerID,
      vehicleId: r.VehicleID
    })));
  } catch (e) { fail(res, e); }
});

app.post("/api/reservations", async (req, res) => {
  try {
    const { startDate, endDate, customerId, vehicleId } = req.body;
    const r = await run(
      "INSERT INTO RESERVATION (StartDate, EndDate, CustomerID, VehicleID) VALUES (?,?,?,?)",
      [startDate ?? "", endDate ?? "", Number(customerId), Number(vehicleId)]
    );
    ok(res, { reservationId: r.lastID });
  } catch (e) { fail(res, e); }
});

app.put("/api/reservations/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { startDate, endDate, customerId, vehicleId } = req.body;
    await run(
      "UPDATE RESERVATION SET StartDate=?, EndDate=?, CustomerID=?, VehicleID=? WHERE ReservationID=?",
      [startDate ?? "", endDate ?? "", Number(customerId), Number(vehicleId), id]
    );
    ok(res);
  } catch (e) { fail(res, e); }
});

app.delete("/api/reservations/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await run("DELETE FROM RESERVATION WHERE ReservationID=?", [id]);
    ok(res);
  } catch (e) { fail(res, e); }
});

// ===================== RENTAL_CONTRACT (UI calls /api/contracts) =====================
app.get("/api/contracts", async (req, res) => {
  try {
    const rows = await all("SELECT * FROM RENTAL_CONTRACT ORDER BY ContractID DESC");
    res.json(rows.map(c => ({
      contractId: c.ContractID,
      contractDate: c.ContractDate,
      totalAmount: c.TotalAmount,
      customerId: c.CustomerID,
      vehicleId: c.VehicleID
    })));
  } catch (e) { fail(res, e); }
});

app.post("/api/contracts", async (req, res) => {
  try {
    const { contractDate, totalAmount, customerId, vehicleId } = req.body;
    const r = await run(
      "INSERT INTO RENTAL_CONTRACT (ContractDate, TotalAmount, CustomerID, VehicleID) VALUES (?,?,?,?)",
      [contractDate ?? "", Number(totalAmount ?? 0), Number(customerId), Number(vehicleId)]
    );
    ok(res, { contractId: r.lastID });
  } catch (e) { fail(res, e); }
});

app.put("/api/contracts/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { contractDate, totalAmount, customerId, vehicleId } = req.body;
    await run(
      "UPDATE RENTAL_CONTRACT SET ContractDate=?, TotalAmount=?, CustomerID=?, VehicleID=? WHERE ContractID=?",
      [contractDate ?? "", Number(totalAmount ?? 0), Number(customerId), Number(vehicleId), id]
    );
    ok(res);
  } catch (e) { fail(res, e); }
});

app.delete("/api/contracts/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await run("DELETE FROM RENTAL_CONTRACT WHERE ContractID=?", [id]);
    ok(res);
  } catch (e) { fail(res, e); }
});

// ===================== PAYMENT =====================
app.get("/api/payments", async (req, res) => {
  try {
    const rows = await all("SELECT * FROM PAYMENT ORDER BY PaymentID DESC");
    res.json(rows.map(p => ({
      paymentId: p.PaymentID,
      amount: p.Amount,
      paymentDate: p.PaymentDate,
      contractId: p.ContractID
    })));
  } catch (e) { fail(res, e); }
});

app.post("/api/payments", async (req, res) => {
  try {
    const { amount, paymentDate, contractId } = req.body;
    const r = await run(
      "INSERT INTO PAYMENT (Amount, PaymentDate, ContractID) VALUES (?,?,?)",
      [Number(amount ?? 0), paymentDate ?? "", Number(contractId)]
    );
    ok(res, { paymentId: r.lastID });
  } catch (e) { fail(res, e); }
});

app.put("/api/payments/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { amount, paymentDate, contractId } = req.body;
    await run(
      "UPDATE PAYMENT SET Amount=?, PaymentDate=?, ContractID=? WHERE PaymentID=?",
      [Number(amount ?? 0), paymentDate ?? "", Number(contractId), id]
    );
    ok(res);
  } catch (e) { fail(res, e); }
});

app.delete("/api/payments/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await run("DELETE FROM PAYMENT WHERE PaymentID=?", [id]);
    ok(res);
  } catch (e) { fail(res, e); }
});

// ===================== MAINTENANCE =====================
app.get("/api/maintenance", async (req, res) => {
  try {
    const rows = await all("SELECT * FROM MAINTENANCE ORDER BY MaintenanceID DESC");
    res.json(rows.map(m => ({
      maintenanceId: m.MaintenanceID,
      maintenanceDate: m.MaintenanceDate,
      cost: m.Cost,
      vehicleId: m.VehicleID
    })));
  } catch (e) { fail(res, e); }
});

app.post("/api/maintenance", async (req, res) => {
  try {
    const { maintenanceDate, cost, vehicleId } = req.body;
    const r = await run(
      "INSERT INTO MAINTENANCE (MaintenanceDate, Cost, VehicleID) VALUES (?,?,?)",
      [maintenanceDate ?? "", Number(cost ?? 0), Number(vehicleId)]
    );
    ok(res, { maintenanceId: r.lastID });
  } catch (e) { fail(res, e); }
});

app.put("/api/maintenance/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { maintenanceDate, cost, vehicleId } = req.body;
    await run(
      "UPDATE MAINTENANCE SET MaintenanceDate=?, Cost=?, VehicleID=? WHERE MaintenanceID=?",
      [maintenanceDate ?? "", Number(cost ?? 0), Number(vehicleId), id]
    );
    ok(res);
  } catch (e) { fail(res, e); }
});

app.delete("/api/maintenance/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await run("DELETE FROM MAINTENANCE WHERE MaintenanceID=?", [id]);
    ok(res);
  } catch (e) { fail(res, e); }
});

app.listen(5050, () => console.log("API running on http://localhost:5050"));