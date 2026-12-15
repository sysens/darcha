import { notFound } from 'next/navigation';

// Noma'lum manzillar ham [locale]/not-found.tsx ni ko'rsatsin (aks holda Next'ning inglizcha sahifasi chiqadi).
export default function Rest() { notFound(); }
