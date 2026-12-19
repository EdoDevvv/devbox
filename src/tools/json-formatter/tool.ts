import { defineTool } from '../types';

export default defineTool({
  id: 'json-formatter',
  name: 'JSON Formatter',
  description: 'Format, minify and validate JSON with precise, readable error messages.',
  category: 'formatters',
  keywords: [
    'json',
    'validator',
    'beautify',
    'prettify',
    'lint',
    'minify',
    'pretty print',
    'parse',
  ],
  load: () => import('./JsonFormatter'),
});
