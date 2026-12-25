import securityRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'public/**/*'],
  },
  {
    files: ['**/*.rules'],
    ...securityRulesPlugin.configs['flat/recommended'],
  },
];
