import { redirect } from 'next/navigation';

export default function HomePage() {
  redirect('/app/dashboard/resumes');
  return null;
} 