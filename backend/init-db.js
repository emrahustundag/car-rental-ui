import { db } from "./db.js";

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS BRANCH (
    BranchID INTEGER PRIMARY KEY,
    BranchName TEXT,
    City TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS CUSTOMER (
    CustomerID INTEGER PRIMARY KEY,
    FullName TEXT,
    Phone TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS VEHICLE (
    VehicleID INTEGER PRIMARY KEY,
    PlateNumber TEXT UNIQUE,
    Category TEXT,
    Status TEXT,
    BranchID INTEGER
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS RESERVATION (
    ReservationID INTEGER PRIMARY KEY,
    StartDate TEXT,
    EndDate TEXT,
    CustomerID INTEGER,
    VehicleID INTEGER
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS RENTAL_CONTRACT (
    ContractID INTEGER PRIMARY KEY,
    ContractDate TEXT,
    TotalAmount REAL,
    CustomerID INTEGER,
    VehicleID INTEGER
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS PAYMENT (
    PaymentID INTEGER PRIMARY KEY,
    Amount REAL,
    PaymentDate TEXT,
    ContractID INTEGER
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS MAINTENANCE (
    MaintenanceID INTEGER PRIMARY KEY,
    MaintenanceDate TEXT,
    Cost REAL,
    VehicleID INTEGER
  )`);
});

console.log("Database initialized.");
