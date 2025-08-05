const pool = require("./db.js");
const fs = require("fs");
const path = require("path");

async function runMigration() {
  try {
    console.log("Начинаю миграцию базы данных...");

    // Read migration file
    const migrationPath = path.join(__dirname, "migration-detailed-info.sql");
    const migrationSQL = fs.readFileSync(migrationPath, "utf8");

    // Execute migration
    await pool.query(migrationSQL);

    console.log("✅ Миграция успешно выполнена!");
    console.log("Добавлены поля:");
    console.log("- detailed_description");
    console.log("- treatment_needed");
    console.log("- urgency_level");
    console.log("- medical_diagnosis");
    console.log("- patient_age");
    console.log("- fundraiser_media таблица");
  } catch (error) {
    console.error("❌ Ошибка при выполнении миграции:", error);
  } finally {
    await pool.end();
  }
}

// Run migration
runMigration();
