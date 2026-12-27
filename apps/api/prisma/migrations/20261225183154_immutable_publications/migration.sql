-- Stock publications are immutable snapshots: once published, neither the publication header
-- nor its items may be modified. Deletion is only possible through tenant deletion (CASCADE),
-- which the application never performs (tenants are suspended, not deleted), or TRUNCATE in demo resets.
CREATE OR REPLACE FUNCTION pharmasetu_block_publication_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Stock publications are immutable (table %, operation %)', TG_TABLE_NAME, TG_OP
    USING ERRCODE = 'integrity_constraint_violation';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER stock_publication_items_immutable
  BEFORE UPDATE ON "StockPublicationItem"
  FOR EACH ROW EXECUTE FUNCTION pharmasetu_block_publication_mutation();

CREATE TRIGGER stock_publications_immutable
  BEFORE UPDATE ON "StockPublication"
  FOR EACH ROW EXECUTE FUNCTION pharmasetu_block_publication_mutation();
