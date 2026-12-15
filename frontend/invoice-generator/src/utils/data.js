import {
  Sparkles,
  BarChart2,
  Mail,
  FileText,
  FileClock,
  LayoutDashboard,
  Plus,
  Users,
  Palette,
} from "lucide-react";

export const FEATURES = [
  {
    icon: Sparkles,
    title: "AI Invoice Creation",
    description:
      "Paste any text, email, or receipt, and let our AI instantly generate,  complete, professional invoice for you",
  },
  {
    icon: BarChart2,
    title: "AI-Powered Dashboard",
    description:
      "Get smart, actionable insights about your business finances, generated automatically by our AI analytics engine",
  },
  {
    icon: Mail,
    title: "Smart Reminders",
    description:
      "Automatically generate polite and effective payment reminder emails for overdue invoices with a single click",
  },
  {
    icon: FileText,
    title: "Easy Invoice Management",
    description:
      "Easily manage all your invoices, track payments, and send reminders for overdue payments",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "This is app saved me hours of work. I can now create and send invoices in minutes!",
    author: "John Doe",
    title: "Freelancer",
    avatar: "https://placehold.co/100x100/000000/ffffff?text=JD",
  },
  {
    quote: "This best invoicing app i have ever used!",
    author: "John Smith",
    title: "Small Busines Owner",
    avatar: "https://placehold.co/100x100/000000/ffffff?text=JD",
  },
  {
    quote: "I love the dashboard and reporting features.",
    author: "Pete Jones",
    title: "Graphic Designer",
    avatar: "https://placehold.co/100x100/000000/ffffff?text=JS",
  },
];

export const FAQS = [
  {
    question: "How long does it take to create an invoice?",
    answer: "It takes less than 30 seconds to create an invoice.",
  },
  {
    question: "Do I need any technical skills to use this app?",
    answer: "No, you don't need any technical skills to use this app.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Yes, your data is secure. We use industry-standard encryption to protect your data.",
  },
  {
    question: "Can I download the invoice?",
    answer: "Yes, you can download the invoice as a PDF.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major payment methods.",
  },
  {
    question: "What currencies do you support?",
    answer: "We support all major currencies.",
  },
];

export const NAVIGATION_MENU = [
  {
    id: "dashboard",
    name: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "invoices",
    name: "Invoices",
    icon: FileText,
  },
  {
    id: "invoices/new",
    name: "Create Invoice",
    icon: Plus,
  },
  {
    id: "drafts",
    name: "Drafts",
    icon: FileClock,
  },
  {
    id: "templates",
    name: "Invoice Design",
    icon: Palette,
  },
  {
    id: "profile",
    name: "Profile",
    icon: Users,
  },
];
