/** Known SpEL function signatures for display in the function selector popover */
export const FUNCTION_SIGNATURES: Record<string, string[]> = {
  '#sum': ['list', 'expression'],
  '#avg': ['list', 'expression'],
  '#count': ['list', 'condition'],
  '#max': ['list', 'expression'],
  '#min': ['list', 'expression'],
  '#any': ['list', 'condition'],
  '#all': ['list', 'condition'],
  '#dateRangeDays': ['list', 'startDateField', 'endDateField'],
  '#sumNestedWhere': ['parentList', 'childListField', 'conditionField', 'conditionValue', 'amountField'],
  '#sumNestedWhereEquals': ['parentList', 'childListField', 'conditionField', 'conditionValue', 'amountField'],
  '#existsInNested': ['parentList', 'childListField', 'conditionField', 'conditionValue'],
  '#existsInNestedValues': ['parentList', 'childField', 'grandChildField', 'checkField'],
  '#sumNestedWithParentCondition': [
    'parentList', 'childField', 'amountField', 'parentCondField', 'parentCondValues',
    'childCondField', 'childCondValues', 'childExcludeField', 'childExcludeValues',
    'childEqField', 'childEqValue',
  ],
};
