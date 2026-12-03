## ADDED Requirements

### Requirement: Documented domain surface matches the code

The README contracts table, TECHNICAL_SPEC §5 and the `@/domain` barrel SHALL expose every public D7 domain helper.

#### Scenario: Importing the letter from the shared barrel

- **WHEN** a feature imports `buildLetter` from `@/domain`
- **THEN** it receives the same function as `@/domain/letter`

#### Scenario: Reading the contracts table

- **WHEN** a teammate reads the README contracts table
- **THEN** it lists every exported outcome helper and the letter module
