# NelsonGPT

**Smart Pediatric Assistant**

NelsonGPT is a specialized AI-powered clinical companion designed for pediatricians. Built on a RAG (Retrieval-Augmented Generation) architecture, it provides evidence-based answers from the Nelson Textbook of Pediatrics to support clinical decision-making.

![NelsonGPT](./public/nelson-logo.svg)

## 🩺 What is NelsonGPT?

NelsonGPT acts as a real-time pediatric support system for clinical decision-making. Instead of being just another chatbot, it's like having the Nelson Textbook of Pediatrics sitting on your shoulder, whispering the latest evidence-based answers—without the 3 kg backache.

### Key Features

- **🎓 Academic Mode**: Detailed explanations with full context from Nelson's Textbook. Ideal for in-depth study, research, and comprehensive understanding of pediatric conditions.

- **⚡ Clinical Mode**: Quick clinical guidance for on-the-go decision-making. Concise, actionable answers for busy pediatricians who need rapid reference during patient care.

- **📚 Evidence-Based**: Responses are backed by the authoritative Nelson Textbook of Pediatrics, ensuring accuracy and reliability.

- **🔐 Secure Authentication**: Supabase-powered authentication for secure access and chat history management.

- **🌓 Modern UI**: Clean, responsive interface with light/dark themes built with Tailwind CSS and shadcn/ui.

- **🚀 Self-Hostable**: Open-source and fully self-hostable for institutional deployment.

## Quick Start

### Prerequisites

- Node.js 22.x or higher
- npm 10.x or higher
- Mistral API key ([Get one here](https://console.mistral.ai/))
- (Optional) Supabase account for authentication ([Get started](https://supabase.com/))

### Local Development

1. **Clone the repository**
   ```bash
   git clone <your-nelsongpt-repo-url>
   cd nelsongpt
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy the example environment file:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Edit `.env.local` and add your configuration:
   ```env
   # Required: Mistral API Key
   MISTRAL_API_KEY=your_mistral_api_key_here
   
   # Required: CSRF Protection (generate a random 32-character string)
   CSRF_SECRET=your_32_character_random_string
   
   # Optional: Supabase Configuration (for authentication)
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE=your_supabase_service_role_key
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Configuration

### Mistral API Setup

1. Sign up for a Mistral AI account at [console.mistral.ai](https://console.mistral.ai/)
2. Generate an API key from your dashboard
3. Add the key to your `.env.local` file

### Supabase Setup (Optional)

Supabase provides authentication and chat history storage. While optional, it's recommended for production use:

1. Create a Supabase project at [supabase.com](https://supabase.com/)
2. Get your project URL and anon key from Project Settings > API
3. Add the keys to your `.env.local` file
4. Set up authentication providers (Email, Google, etc.) in Supabase dashboard

For detailed Supabase setup instructions, see [INSTALL.md](./INSTALL.md).

## Features in Detail

### Two Specialized Modes

**Academic Mode** (Powered by Mistral Large)
- Comprehensive explanations with context
- Detailed differential diagnoses
- Evidence-based treatment protocols
- Perfect for research and education

**Clinical Mode** (Powered by Mistral Small)
- Quick, actionable answers
- Rapid reference during patient care
- Concise clinical guidance
- Optimized for time-sensitive decisions

### Pediatric-Focused Suggestions

NelsonGPT comes with built-in prompts for common pediatric scenarios:
- Clinical questions and diagnosis
- Treatment protocols
- Guidelines and best practices
- Developmental milestones
- Prevention strategies
- Emergency management

## Deployment

### Deploy to Vercel

The easiest way to deploy NelsonGPT is using Vercel:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=<your-repo-url>)

1. Click the "Deploy" button above
2. Add your environment variables in Vercel's dashboard
3. Deploy!

### Environment Variables for Production

Make sure to set these in your production environment:

- `MISTRAL_API_KEY` - Your Mistral API key (Required)
- `CSRF_SECRET` - A secure random string (Required)
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL (Optional)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key (Optional)
- `SUPABASE_SERVICE_ROLE` - Your Supabase service role key (Optional)

### Docker Deployment

Build and run with Docker:

```bash
# Build the image
docker build -t nelsongpt .

# Run the container
docker run -p 3000:3000 \
  -e MISTRAL_API_KEY=your_key \
  -e CSRF_SECRET=your_secret \
  nelsongpt
```

## Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) with React 19
- **AI SDK**: [Vercel AI SDK](https://sdk.vercel.ai/)
- **AI Model**: [Mistral AI](https://mistral.ai/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animation**: [Motion](https://motion.dev/)
- **Auth & Database**: [Supabase](https://supabase.com/)
- **Icons**: [Phosphor Icons](https://phosphoricons.com/)

## Project Structure

```
nelsongpt/
├── app/                      # Next.js app directory
│   ├── api/                  # API routes
│   │   ├── chat/            # Chat endpoint with Mistral integration
│   │   └── ...
│   ├── components/          # React components
│   │   ├── chat/           # Chat interface components
│   │   ├── layout/         # Layout components
│   │   └── ...
│   └── ...
├── components/              # Shared UI components
│   ├── ui/                 # shadcn/ui components
│   └── icons/              # Icon components
├── lib/                     # Utility functions and configurations
│   ├── models/             # Model configurations (Academic/Clinical modes)
│   ├── supabase/          # Supabase client setup
│   └── ...
├── public/                  # Static assets
└── ...
```

## Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Type check
npm run type-check
```

### Contributing

This project is designed for institutional use. For feature requests or bug reports, please contact your system administrator.

## Security & Privacy

- All API keys are stored securely as environment variables
- User authentication is handled by Supabase
- Chat history is stored securely in Supabase (when enabled)
- No patient data should be entered into the system without proper HIPAA compliance measures

⚠️ **Important**: This tool is designed to assist healthcare professionals but should not replace clinical judgment. Always verify information and follow institutional guidelines.

## License

Apache License 2.0

## Acknowledgments

- Built on the foundation of [Zola](https://github.com/ibelick/zola) - an excellent open-source chat interface
- Powered by [Mistral AI](https://mistral.ai/) for state-of-the-art language understanding
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Authentication by [Supabase](https://supabase.com/)

---

**NelsonGPT** - Your AI-powered pediatric clinical companion 🩺
