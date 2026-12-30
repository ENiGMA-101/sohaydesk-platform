import assert from "node:assert/strict";
import { getTableColumns, getTableName } from "drizzle-orm";
import * as schema from "../src/db/schema";
import { expectedColumns, initialStatements } from "../src/db/initial-schema";

const actual = Object.fromEntries(Object.values(schema).map(table => [
  getTableName(table), Object.values(getTableColumns(table)).map(column=>column.name).sort(),
]));
const expected = Object.fromEntries(Object.entries(expectedColumns).map(([name,columns])=>[name,[...columns].sort()]));
assert.deepEqual(actual,expected);
assert.equal(initialStatements.filter(statement=>statement.startsWith("CREATE TABLE ")).length,Object.keys(expected).length);
assert(initialStatements.every(statement => /^(CREATE TABLE |ALTER TABLE ".*" ADD CONSTRAINT )/.test(statement)));
console.log("Fresh database bootstrap matches the columns of all "+Object.keys(expected).length+" schema tables.");
