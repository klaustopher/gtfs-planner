package gtfsimport

import (
	"database/sql"
	_ "embed"
	"fmt"
)

//go:embed tables.sql
var tablesSQL string

//go:embed indexes.sql
var indexesSQL string

// ApplyTables creates the (empty) tables. Run before bulk inserts.
func ApplyTables(db *sql.DB) error {
	if _, err := db.Exec(tablesSQL); err != nil {
		return fmt.Errorf("create tables failed: %w", err)
	}
	return nil
}

// ApplyIndexes creates the indexes and runs ANALYZE. Run after inserts and
// normalization so bulk loading stays fast and the planner gets statistics.
func ApplyIndexes(db *sql.DB) error {
	if _, err := db.Exec(indexesSQL); err != nil {
		return fmt.Errorf("create indexes failed: %w", err)
	}
	if _, err := db.Exec("ANALYZE"); err != nil {
		return fmt.Errorf("analyze failed: %w", err)
	}
	return nil
}
