package db

import (
	"database/sql"
	"path/filepath"
	"testing"

	"gtfs-planner/internal/gtfsimport"
)

func schemaOf(t *testing.T, conn *sql.DB) map[string]string {
	t.Helper()
	rows, err := conn.Query(`SELECT name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'`)
	if err != nil {
		t.Fatalf("reading sqlite_master failed: %v", err)
	}
	defer rows.Close()

	schema := make(map[string]string)
	for rows.Next() {
		var name, stmt string
		if err := rows.Scan(&name, &stmt); err != nil {
			t.Fatalf("scanning sqlite_master failed: %v", err)
		}
		schema[name] = stmt
	}
	return schema
}

func TestTestDatabaseMatchesImporterSchema(t *testing.T) {
	fresh, err := sql.Open("sqlite3", filepath.Join(t.TempDir(), "fresh.sqlite"))
	if err != nil {
		t.Fatalf("opening fresh database failed: %v", err)
	}
	defer fresh.Close()
	if err := gtfsimport.ApplyTables(fresh); err != nil {
		t.Fatal(err)
	}
	if err := gtfsimport.ApplyIndexes(fresh); err != nil {
		t.Fatal(err)
	}

	db := skipIfNoDatabase(t)
	defer db.Close()

	want := schemaOf(t, fresh)
	got := schemaOf(t, db.conn.DB)

	for name, stmt := range want {
		if got[name] != stmt {
			t.Errorf("%s differs from the importer schema; rebuild test.sqlite (see testdata/README.md)", name)
		}
	}
	for name := range got {
		if _, ok := want[name]; !ok {
			t.Errorf("%s is not in the importer schema; rebuild test.sqlite (see testdata/README.md)", name)
		}
	}
}
