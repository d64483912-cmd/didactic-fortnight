# NelsonGPT Quick Start Guide

This guide will help you get NelsonGPT up and running in minutes.

## Prerequisites

Before you begin, make sure you have:

- ✅ Node.js 22.x or higher installed
- ✅ npm 10.x or higher installed
- ✅ A Mistral AI API key ([Sign up here](https://console.mistral.ai/))
- ⚡ (Optional) A Supabase account for authentication

## Step 1: Get Your Mistral API Key

1. Go to [https://console.mistral.ai/](https://console.mistral.ai/)
2. Sign up or log in
3. Navigate to "API Keys" in the dashboard
4. Create a new API key
5. Copy the key (you'll need it in Step 3)

## Step 2: Install Dependencies

```bash
# Install all required packages
npm install
```

This will take a minute or two to complete.

## Step 3: Configure Environment

```bash
# Copy the example environment file
cp .env.local.example .env.local
```

Now edit `.env.local` with your favorite text editor and add:

```env
# Required: Your Mistral API key
MISTRAL_API_KEY=your_mistral_api_key_here

# Required: Generate a random 32-character string for CSRF protection
CSRF_SECRET=change_this_to_random_32_chars!

# Optional: Add Supabase credentials if you want authentication
# NEXT_PUBLIC_SUPABASE_URL=
# NEXT_PUBLIC_SUPABASE_ANON_KEY=
# SUPABASE_SERVICE_ROLE=
```

### Generating CSRF Secret

You can generate a secure CSRF secret using:

```bash
# On macOS/Linux:
openssl rand -base64 32

# Or in Node.js:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Step 4: Run the Development Server

```bash
npm run dev
```

Wait for the message:
```
✓ Ready in X.Xs
```

## Step 5: Open Your Browser

Navigate to [http://localhost:3000](http://localhost:3000)

You should see the NelsonGPT interface! 🎉

## Understanding the Two Modes

### 🎓 Academic Mode
- **Use for**: Detailed study, research, comprehensive understanding
- **Response style**: In-depth explanations with context
- **Best for**: Learning, teaching, reference material
- **Model**: Mistral Large

### ⚡ Clinical Mode  
- **Use for**: Quick answers during patient care
- **Response style**: Concise, actionable guidance
- **Best for**: On-the-go decisions, rapid reference
- **Model**: Mistral Small

**Switch between modes** using the model selector dropdown in the chat interface.

## Testing Your Setup

Try these example prompts:

### In Academic Mode:
```
What is the pathophysiology of bronchiolitis in infants?
```

### In Clinical Mode:
```
What is the appropriate antibiotic dosing for acute otitis media in a 3-year-old?
```

## Without Supabase (Guest Mode)

NelsonGPT works perfectly without Supabase! You'll be automatically logged in as a guest user. However, you won't have:
- ❌ Persistent chat history
- ❌ User authentication
- ❌ Multi-device sync

This is perfect for:
- ✅ Local development
- ✅ Testing
- ✅ Single-user installations

## With Supabase (Full Features)

To enable authentication and chat history:

1. Create a Supabase project at [https://supabase.com](https://supabase.com)
2. Get your project credentials from Project Settings > API
3. Add them to `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE=your-service-role-key
   ```
4. Restart the dev server

For detailed Supabase setup, see [INSTALL.md](./INSTALL.md)

## Common Issues

### "Module not found" errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Port 3000 already in use
```bash
# Use a different port
PORT=3001 npm run dev
```

### Mistral API errors
- Double-check your API key in `.env.local`
- Ensure you have credits in your Mistral account
- Check [Mistral's status page](https://status.mistral.ai/)

## Next Steps

### For Development
- Read the [README.md](./README.md) for full documentation
- Explore the codebase structure
- Customize the pediatric prompts in `lib/config.ts`

### For Production
- See deployment options in [README.md](./README.md#deployment)
- Set up Supabase for authentication
- Configure proper environment variables
- Review security settings

## Getting Help

- 📚 Check [README.md](./README.md) for detailed documentation
- 🔧 Review [NELSONGPT_CHANGES.md](./NELSONGPT_CHANGES.md) to understand the architecture
- 📖 Read [INSTALL.md](./INSTALL.md) for advanced configuration

## Important Reminders

⚠️ **Clinical Use Warning**: This tool is designed to assist healthcare professionals but should not replace clinical judgment. Always verify information and follow institutional guidelines.

🔐 **Privacy**: Do not enter actual patient data or protected health information (PHI) without proper HIPAA compliance measures in place.

---

**Ready to go!** Start exploring NelsonGPT and experience AI-powered pediatric clinical support! 🩺
