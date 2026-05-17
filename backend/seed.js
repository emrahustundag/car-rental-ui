import { db } from "./db.js";

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

(async () => {
  const b = await get("SELECT COUNT(*) AS c FROM BRANCH");
  if (b.c === 0) {
    await run("INSERT INTO BRANCH (BranchName, City) VALUES (?,?)", ["Ankara Branch", "Ankara"]);
    await run("INSERT INTO BRANCH (BranchName, City) VALUES (?,?)", ["Eskisehir Branch", "Eskisehir"]);
    await run("INSERT INTO BRANCH (BranchName, City) VALUES (?,?)", ["Istanbul Branch", "Istanbul"]);
  }

  const c = await get("SELECT COUNT(*) AS c FROM CUSTOMER");
  if (c.c === 0) {
    await run("INSERT INTO CUSTOMER (FullName, Phone) VALUES (?,?)", ["Emrah Ustundag", "05551234567"]);
    await run("INSERT INTO CUSTOMER (FullName, Phone) VALUES (?,?)", ["Ramazan Erten", "05436640891"]);
    await run("INSERT INTO CUSTOMER (FullName, Phone) VALUES (?,?)", ["Oguzhan Kolbasi", "05431234567"]);
    await run("INSERT INTO CUSTOMER (FullName, Phone) VALUES (?,?)", ["Mehmet Ali", "05321234567"]);
  }

  const v = await get("SELECT COUNT(*) AS c FROM VEHICLE");
  if (v.c < 10) {
    const vehicles = [
      ["19EU833","sedan","available",1],
      ["06RMZ27","hatchback","available",3],
      ["34AVS123","suv","available",3],
      ["26ESK456","sedan","maintenance",2],
      ["35IZM789","suv","available",1],
      ["07ANT321","hatchback","rented",1],
      ["16BRS654","sedan","available",2],
      ["01ADA987","suv","available",1],
      ["10BLK111","sedan","available",2],
      ["20DNZ222","hatchback","available",3]
    ];
    for (const x of vehicles) {
      try {
        await run("INSERT INTO VEHICLE (PlateNumber, Category, Status, BranchID) VALUES (?,?,?,?)", x);
      } catch {}
    }
  }

  const r = await get("SELECT COUNT(*) AS c FROM RESERVATION");
  if (r.c === 0) {
    await run("INSERT INTO RESERVATION (StartDate, EndDate, CustomerID, VehicleID) VALUES (?,?,?,?)", ["2025-12-25","2025-12-27",1,1]);
    await run("INSERT INTO RESERVATION (StartDate, EndDate, CustomerID, VehicleID) VALUES (?,?,?,?)", ["2025-12-28","2025-12-30",2,2]);
  }

  const ct = await get("SELECT COUNT(*) AS c FROM RENTAL_CONTRACT");
  if (ct.c === 0) {
    await run("INSERT INTO RENTAL_CONTRACT (ContractDate, TotalAmount, CustomerID, VehicleID) VALUES (?,?,?,?)", ["2025-12-21",4500,1,1]);
    await run("INSERT INTO RENTAL_CONTRACT (ContractDate, TotalAmount, CustomerID, VehicleID) VALUES (?,?,?,?)", ["2025-12-22",1200,2,2]);
  }

  const p = await get("SELECT COUNT(*) AS c FROM PAYMENT");
  if (p.c === 0) {
    await run("INSERT INTO PAYMENT (Amount, PaymentDate, ContractID) VALUES (?,?,?)", [4500,"2025-12-21",1]);
    await run("INSERT INTO PAYMENT (Amount, PaymentDate, ContractID) VALUES (?,?,?)", [1200,"2025-12-22",2]);
  }

  const m = await get("SELECT COUNT(*) AS c FROM MAINTENANCE");
  if (m.c === 0) {
    await run("INSERT INTO MAINTENANCE (MaintenanceDate, Cost, VehicleID) VALUES (?,?,?)", ["2025-12-10",800,4]);
    await run("INSERT INTO MAINTENANCE (MaintenanceDate, Cost, VehicleID) VALUES (?,?,?)", ["2025-12-12",150,4]);
  }

  console.log("Seed completed.");
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });