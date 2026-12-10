import { dataTableDefaults } from './dataTable';

describe('dataTableDefaults', () => {
  // A-U16
  it('A-U16 has the table defaults of guideline section 9.3', () => {
    expect(dataTableDefaults).toEqual({
      withTableBorder: true,
      borderRadius: 'md',
      highlightOnHover: true,
      verticalSpacing: 'xs',
      minHeight: 150,
    });
  });
});
