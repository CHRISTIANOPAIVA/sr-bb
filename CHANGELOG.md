# Changelog - Security & Architecture Improvements

## 2026-12-20 - Chave da OpenAI só no servidor

- **Removido**: chamada direta do navegador para a OpenAI com `VITE_OPENAI_API_KEY` (a chave ia para o bundle).
- **Alterado**: `src/SrBB.jsx` sempre usa o proxy `/api/openai`.
- **Adicionado**: middleware em `vite.config.js` que serve `api/openai.js` no `npm run dev`, lendo `OPENAI_API_KEY` do `.env`.
- **Ação**: apague `VITE_OPENAI_API_KEY` do `.env` local e da Vercel, se existir.

## 2025-10-31 - Critical Security Fixes & Refactoring

### 🔴 CRITICAL - Security Fixes

#### 1. API Key Protection
- **Added**: `.gitignore` file to prevent committing sensitive files
- **Added**: `.env.example` template with safe placeholder values
- **Created**: `SECURITY-NOTICE.md` with immediate action steps
- **Action Required**: Revoke exposed API keys immediately (see SECURITY-NOTICE.md)

#### 2. CORS Restrictions
- **Updated**: `api/openai.js` with origin-based CORS validation
- **Added**: Whitelist for allowed origins
- **Security**: Wildcard CORS now only enabled in development mode
- **Production**: Only specified domains can access the API proxy

#### 3. Rate Limiting
- **Added**: In-memory rate limiter in `api/openai.js`
- **Limit**: 20 requests per minute per IP address
- **Protection**: Prevents API abuse and excessive costs
- **Response**: Returns 429 status with retry information

### ⚙️ Infrastructure Improvements

#### 4. Tailwind CSS - Proper Installation
- **Removed**: CDN script from `index.html`
- **Installed**: `tailwindcss`, `postcss`, and `autoprefixer` via npm
- **Created**: `tailwind.config.js` with custom theme configuration
- **Created**: `postcss.config.js` for build process
- **Updated**: `src/styles.css` with Tailwind directives
- **Benefit**: Better performance, smaller bundle, full Tailwind features

#### 5. Error Boundary Implementation
- **Created**: `src/components/ErrorBoundary.jsx`
- **Updated**: `src/main.jsx` to wrap app with error boundary
- **Features**:
  - Catches React component errors
  - User-friendly error UI
  - Reload and retry options
  - Development mode shows error details
  - Production mode hides technical details

### 🏗️ Code Architecture Improvements

#### 6. Component Extraction
Created reusable components to improve maintainability:

- **`QuickCommandButton.jsx`**: Reusable command button component
- **`ChatMessage.jsx`**: Individual chat message display
- **`LoadingIndicator.jsx`**: Typing animation component
- **`ProgressCard.jsx`**: Progress tracking card
- **`TestHistoryList.jsx`**: Test history display

**Benefits**:
- Better code organization
- Easier to test
- Reusable components
- Reduced file size of main component
- Improved maintainability

### 📦 New Files Created

```
bb/
├── .gitignore                          # Git ignore rules
├── .env.example                        # Environment template
├── SECURITY-NOTICE.md                  # Security instructions
├── CHANGELOG.md                        # This file
├── tailwind.config.js                  # Tailwind configuration
├── postcss.config.js                   # PostCSS configuration
└── src/
    └── components/
        ├── ErrorBoundary.jsx           # Error handling
        ├── QuickCommandButton.jsx      # Command button
        ├── ChatMessage.jsx             # Message display
        ├── LoadingIndicator.jsx        # Loading state
        ├── ProgressCard.jsx            # Progress tracking
        └── TestHistoryList.jsx         # Test history
```

### 📝 Files Modified

- **`api/openai.js`**: Added CORS restrictions and rate limiting
- **`src/styles.css`**: Added Tailwind directives
- **`src/main.jsx`**: Wrapped app with ErrorBoundary
- **`index.html`**: Removed Tailwind CDN script
- **`package.json`**: Added Tailwind dependencies

### ✅ Deployment Checklist

Before deploying to production:

- [ ] **CRITICAL**: Revoke old API keys from OpenAI dashboard
- [ ] Generate new API keys
- [ ] Update Vercel environment variables with new keys
- [ ] Update CORS whitelist in `api/openai.js` with production domain
- [ ] Test all commands and features
- [ ] Verify error boundary works correctly
- [ ] Check API rate limiting behavior
- [ ] Test on multiple devices and browsers

### 🔧 Configuration Steps

#### Local Development

1. Copy environment template:
   ```bash
   copy .env.example .env
   ```

2. Add your new API keys to `.env`:
   ```
   VITE_OPENAI_API_KEY=your_new_key_here
   OPENAI_API_KEY=your_new_key_here
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Run development server:
   ```bash
   npm run dev
   ```

#### Production Deployment (Vercel)

1. Set environment variables in Vercel dashboard:
   - `OPENAI_API_KEY` = your production key
   - `OPENAI_MODEL` = gpt-4o-mini (optional)

2. Update CORS whitelist in `api/openai.js`:
   ```javascript
   const allowedOrigins = [
     'https://your-actual-domain.vercel.app',
     // ...
   ];
   ```

3. Deploy:
   ```bash
   npm run build
   vercel --prod
   ```

### 🎯 Next Steps (Recommended)

#### High Priority
- [ ] Implement data persistence with localStorage
- [ ] Add request retry logic with exponential backoff
- [ ] Create more unit tests
- [ ] Add analytics/monitoring

#### Medium Priority
- [ ] Extract more components from SrBB.jsx
- [ ] Add custom hooks for business logic
- [ ] Implement proper API service layer
- [ ] Add keyboard shortcuts

#### Low Priority
- [ ] Add PWA support
- [ ] Implement offline mode
- [ ] Add export functionality
- [ ] Create study schedule feature

### 📊 Impact Summary

**Security**: ✅ Critical vulnerabilities fixed
**Performance**: ✅ Improved build size and loading
**Maintainability**: ✅ Better code organization
**Reliability**: ✅ Error boundary prevents crashes
**Protection**: ✅ Rate limiting prevents abuse

### 🆘 Support

If you encounter any issues:
1. Check `SECURITY-NOTICE.md` for immediate actions
2. Review this changelog for all changes
3. Check the browser console for errors
4. Verify environment variables are set correctly

---

**Note**: The exposed API keys in the original `.env` file must be revoked immediately. See `SECURITY-NOTICE.md` for detailed instructions.
