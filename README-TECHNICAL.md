# 🎓 Sr. BB - Technical Documentation

Complete technical documentation for developers and maintainers.

## ⚠️ CRITICAL: Security First

**Before anything else, read `SECURITY-NOTICE.md`!**

The original `.env` file contained exposed API keys that must be revoked immediately.

## 🏗️ Architecture Overview

### Technology Stack

**Frontend**:
- React 18.2.0 (UI framework)
- Vite 5.4.0 (build tool)
- Tailwind CSS 3.4+ (styling)
- Lucide React (icons)
- Zustand 5.0.8 (state management - included but not actively used)

**Backend**:
- Vercel Serverless Functions (API proxy)
- OpenAI GPT-4o-mini (AI model)

**Development**:
- PostCSS + Autoprefixer
- ESLint (recommended to add)
- Git

### Project Structure

```
bb/
├── api/
│   └── openai.js              # Vercel serverless function
│                              # - CORS protection
│                              # - Rate limiting (20 req/min)
│                              # - API key management
│
├── src/
│   ├── components/           # Extracted UI components
│   │   ├── ErrorBoundary.jsx    # React error handling
│   │   ├── QuickCommandButton.jsx
│   │   ├── ChatMessage.jsx
│   │   ├── LoadingIndicator.jsx
│   │   ├── ProgressCard.jsx
│   │   └── TestHistoryList.jsx
│   │
│   ├── main.jsx              # React entry point
│   ├── SrBB.jsx             # Main application component (~1,214 lines)
│   │                        # TODO: Further component extraction
│   │
│   └── styles.css           # Tailwind directives + custom CSS
│                            # - CSS variables for theming
│                            # - Dark/light mode support
│
├── curriculum.txt           # Official exam curriculum (95 topics)
├── index.html              # HTML entry point
│
├── .env.example            # Environment template (safe)
├── .env                    # Your API keys (NEVER commit!)
├── .gitignore              # Git ignore rules
│
├── package.json            # Dependencies
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind configuration
├── postcss.config.js       # PostCSS configuration
│
└── *.md                    # Documentation files
```

## 🔒 Security Implementation

### 1. Environment Variables

**Development (.env)**:
```env
OPENAI_API_KEY=your_server_key       # Server-side
OPENAI_MODEL=gpt-4o-mini            # Optional
```

**Production (Vercel)**:
- Set via Vercel dashboard
- Only `OPENAI_API_KEY` needed
- Never exposed to client

### 2. CORS Protection

**Location**: `api/openai.js:2-17`

```javascript
const allowedOrigins = [
  'https://your-domain.vercel.app',  // Production
  'http://localhost:5173'             // Development
];
```

**Behavior**:
- Production: Whitelist only
- Development: Allow all (fallback)

### 3. Rate Limiting

**Implementation**: `api/openai.js:1-28`

**Settings**:
- Window: 60 seconds
- Limit: 20 requests per window
- Identifier: IP address
- Storage: In-memory Map

**Limitations**:
- Resets on function cold start
- Single-instance only
- Consider Redis for production scale

### 4. API Key Management

**Development**:
- `npm run dev` serves `/api/openai` locally (Vite middleware in `vite.config.js` running `api/openai.js`)
- Key in server-side `OPENAI_API_KEY` (`.env`)
- Never exposed to client

**Production**:
- Proxy through `/api/openai`
- Key in server-side `OPENAI_API_KEY`
- Never exposed to client

## 🎯 Core Functionality

### Command System

**Location**: `src/SrBB.jsx:406-572`

| Command | Function | Line Range |
|---------|----------|------------|
| `/disciplina` | List disciplines | 422-426 |
| `/disciplina [N]` | Show topics | 428-440 |
| `/inicie [N]` | List topics | 442-478 |
| `/inicie [N.T]` | Start lesson | 442-491 |
| `/continue` | Advance lesson | 502-563 |
| `/teste` | Generate test | 493-500 |
| `/progresso` | Show progress | 565-568 |

### AI Integration

**OpenAI API Wrapper**: `src/SrBB.jsx:217-272`

**Features**:
- Environment-based endpoint selection
- Error handling with user-friendly messages
- Token limit configuration
- Temperature control

**API Calls**:

1. **generateLessonContent** (574-626)
   - Max tokens: 2,200
   - Temperature: 0.75
   - Returns: Markdown lesson content

2. **generateTest** (628-672)
   - Max tokens: 2,200
   - Temperature: 0.75
   - Returns: 2 multiple-choice questions

3. **continueLessonContent** (674-714)
   - Max tokens: 2,200
   - Temperature: 0.75
   - Returns: Next lesson stage

4. **corrigirTeste** (848-951)
   - Max tokens: 2,600
   - Temperature: 0.75
   - Returns: Detailed correction

5. **processNaturalQuestion** (792-845)
   - Max tokens: 1,800
   - Temperature: 0.75
   - Returns: Answer to user question

### State Management

**User Progress**: `src/SrBB.jsx:47-55`

```javascript
userProgress = {
  topicosEstudados: [],      // Completed topics
  disciplinaAtual: null,     // Current discipline
  disciplinaAtualTitulo: null,
  topicoAtual: null,         // Current topic
  etapaAtual: 0,            // Lesson stage (0-3)
  historicoTestes: [],       // Test history
  pontuacao: {}             // Scores by topic
}
```

**Limitations**:
- No persistence between sessions
- Lost on page refresh
- TODO: Add localStorage

### Curriculum Parser

**Location**: `src/SrBB.jsx:66-121`

**Input Format**:
```
I - LÍNGUA PORTUGUESA
1. Compreensão de textos
2. Ortografia oficial
...
```

**Output Structure**:
```javascript
[{
  numero: 'I',
  nome: 'LÍNGUA PORTUGUESA',
  tituloCompleto: 'I - LÍNGUA PORTUGUESA',
  topicos: [{
    numero: '1',
    titulo: '1. Compreensão de textos',
    tituloSemNumero: 'Compreensão de textos',
    linha: '1. Compreensão de textos'
  }]
}]
```

**Features**:
- Windows-1252 encoding support
- Multi-line topic support
- Error handling

### Markdown Renderer

**Location**: `src/SrBB.jsx:316-404`

**Custom Implementation**:
- Prevents XSS attacks
- Supports: headings, lists, bold, italic, code, links
- No external dependencies
- Optimized for chat messages

## 🎨 Styling System

### CSS Architecture

**Tailwind Integration**:
- Base, components, utilities layers
- Custom configuration in `tailwind.config.js`
- Extended with custom colors and animations

**Custom CSS Variables**: `src/styles.css:1-21`
```css
--color-bg              # Background
--color-text            # Text
--color-highlight       # Accent
--color-accent          # Secondary
--color-border          # Borders
--radius-*              # Border radius
--transition            # Animation timing
```

### Dark Mode

**Implementation**: CSS class-based

**Toggle**: `src/SrBB.jsx:58, 175-179`

**Behavior**:
- Default: Dark mode
- Persists: Only during session
- TODO: Add localStorage persistence

### Responsive Design

**Breakpoints**:
- Mobile: < 640px
- Tablet: 640px - 1023px
- Desktop: ≥ 1024px

**Mobile Optimizations**:
- Collapsible sidebar
- Stacked form layout
- Touch-friendly buttons

## 🔧 Development Workflow

### Setup

```bash
# Install dependencies
npm install

# Copy environment template
copy .env.example .env

# Edit .env with your keys
notepad .env

# Start development server
npm run dev
```

### Available Scripts

```json
{
  "dev": "vite",              # Dev server (port 5173)
  "build": "vite build",      # Production build
  "preview": "vite preview"   # Preview production build
}
```

### Hot Module Replacement

- Enabled by default in Vite
- Fast refresh for React components
- Preserves state when possible

### Build Process

```bash
npm run build
```

**Output**:
- Directory: `dist/`
- Assets: Hashed filenames
- HTML: Minified
- CSS: Purged unused Tailwind classes
- JS: Minified and tree-shaken

## 🚀 Deployment

### Vercel Configuration

**Build Settings**:
```
Build Command: npm run build
Output Directory: dist
Install Command: npm install
Node Version: 18.x
```

**Environment Variables**:
```
OPENAI_API_KEY=your_production_key
OPENAI_MODEL=gpt-4o-mini
```

**Serverless Functions**:
- Auto-detected from `api/` directory
- Runtime: Node.js 18.x
- Region: Auto (or specify)
- Timeout: 10s default

### Pre-Deployment Checklist

- [ ] Update CORS whitelist in `api/openai.js`
- [ ] Set environment variables in Vercel
- [ ] Test API proxy endpoint
- [ ] Verify rate limiting works
- [ ] Test on mobile devices
- [ ] Check error boundary
- [ ] Review console for errors
- [ ] Test all commands

### Post-Deployment

1. **Test in production**:
   ```bash
   curl -X POST https://your-domain.vercel.app/api/openai \
     -H "Content-Type: application/json" \
     -d '{"messages":[{"role":"user","content":"test"}]}'
   ```

2. **Monitor**:
   - Vercel Analytics
   - Error tracking
   - API usage
   - Performance metrics

## 🐛 Debugging

### Common Issues

**1. API Key Errors**
```
Error: "OpenAI API key is missing"
```
**Solution**: Check environment variables

**2. CORS Errors**
```
Error: "CORS policy blocked"
```
**Solution**: Add domain to allowedOrigins

**3. Rate Limit**
```
Error: "Too many requests"
```
**Solution**: Wait or increase limit

**4. Build Errors**
```
Error: Cannot find module 'tailwindcss'
```
**Solution**: Run `npm install`

### Development Tools

**React DevTools**:
- Inspect component tree
- View props and state
- Profile performance

**Network Tab**:
- Monitor API calls
- Check request/response
- Verify CORS headers

**Console**:
- React warnings
- API errors
- Debug logs

## 📦 Dependencies

### Production

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "lucide-react": "^0.548.0",
  "zustand": "^5.0.8"
}
```

**Notes**:
- Zustand included but unused
- Consider removing or implementing

### Development

```json
{
  "@vitejs/plugin-react": "^4.3.1",
  "autoprefixer": "^10.4.0",
  "postcss": "^8.4.0",
  "tailwindcss": "^3.4.0",
  "vite": "^5.4.0"
}
```

### Package Size Analysis

```bash
npm run build
# Check dist/ folder size
```

**Current Estimated**:
- Vendor bundle: ~150KB (gzipped)
- App bundle: ~50KB (gzipped)
- CSS: ~10KB (gzipped)
- Total: ~210KB

## 🧪 Testing (TODO)

### Recommended Testing Strategy

**Unit Tests** (Jest + React Testing Library):
- Curriculum parser
- Markdown renderer
- Command processor
- Progress tracking

**Integration Tests**:
- Command flow
- API integration
- State management

**E2E Tests** (Playwright):
- Full user workflows
- Command sequences
- Error scenarios

## 📈 Performance Optimization

### Current Optimizations

- Vite's fast builds
- Code splitting (automatic)
- Lazy loading (TODO)
- Tailwind purging

### Recommended Improvements

1. **Memoization**:
   ```javascript
   const renderedMarkdown = useMemo(
     () => renderMarkdown(content),
     [content]
   );
   ```

2. **Component splitting**:
   - Further extract from SrBB.jsx
   - Lazy load with React.lazy()

3. **API caching**:
   - Cache common responses
   - Deduplicate similar requests

4. **State optimization**:
   - Use useReducer for complex state
   - Implement localStorage persistence

## 🔮 Future Enhancements

### High Priority

- [ ] LocalStorage persistence
- [ ] More component extraction
- [ ] Unit tests
- [ ] API retry logic
- [ ] Better error messages

### Medium Priority

- [ ] Flashcard system
- [ ] Study scheduler
- [ ] Export progress
- [ ] Print functionality
- [ ] Keyboard shortcuts

### Low Priority

- [ ] PWA support
- [ ] Offline mode
- [ ] Multiple languages
- [ ] Theme customization
- [ ] Analytics integration

## 📄 License

Educational use. Banco do Brasil trademarks belong to their respective owners.

## 🤝 Contributing

1. Follow existing code style
2. Extract components when adding features
3. Add error handling
4. Update documentation
5. Test thoroughly

## 🆘 Support

- Documentation: See other `*.md` files
- Security: `SECURITY-NOTICE.md`
- Changes: `CHANGELOG.md`
- Issues: Check console and network tab

---

**Version**: 1.0.0 (Security Update)
**Last Updated**: 2025-10-31
