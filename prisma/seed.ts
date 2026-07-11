import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('[Seeding]: Starting database seeding...');

  // 1. Create Default Admin
  const adminEmail = 'admin@luxurydental.com';
  const hashedAdminPassword = await bcrypt.hash('adminpass2026', 12);
  
  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Dr. Alexander Mercer (Director)',
      passwordHash: hashedAdminPassword,
      role: 'SUPERADMIN',
    },
  });
  console.log('[Seeding]: Default Admin created (admin@luxurydental.com / adminpass2026)');

  // 2. Seed Services
  const services = [
    {
      name: 'Dental Implants',
      description: 'Ultra-realistic bio-compatible porcelain implants that permanently replace missing teeth with natural root structures.',
      price: 2500.00,
      duration: 120,
      category: 'Surgical',
      image: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&q=80&w=600',
    },
    {
      name: 'Porcelain Veneers',
      description: 'Custom handcrafted dental shells designed to fit over your teeth, delivering a flawless Hollywood smile with glass-like translucency.',
      price: 1200.00,
      duration: 90,
      category: 'Cosmetic',
      image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=600',
    },
    {
      name: 'Invisalign Aligners',
      description: 'Virtually invisible SmartTrack clear aligners designed to straighten teeth comfortably without metal braces.',
      price: 4500.00,
      duration: 60,
      category: 'Orthodontics',
      image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=600',
    },
    {
      name: 'Micro-Laser Root Canal',
      description: 'Precision therapy using high-magnification endodontics and dental lasers to save damaged teeth painlessly in a single visit.',
      price: 850.00,
      duration: 90,
      category: 'Surgical',
      image: 'https://images.unsplash.com/photo-1579684389782-64d84b5e901a?auto=format&fit=crop&q=80&w=600',
    },
    {
      name: 'Laser Teeth Whitening',
      description: 'Advanced medical laser whitening that lightens enamel by up to 8 shades in just 45 minutes with zero sensitivity.',
      price: 400.00,
      duration: 45,
      category: 'Cosmetic',
      image: 'https://images.unsplash.com/photo-1473445711224-df77b1a30745?auto=format&fit=crop&q=80&w=600',
    },
    {
      name: 'Prophylactic Hygiene Cleaning',
      description: 'Advanced scaling, air-flow polishing, and mineral varnishing to keep teeth and gums in peak luxury condition.',
      price: 150.00,
      duration: 45,
      category: 'Preventive',
      image: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&q=80&w=600',
    },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { name: s.name },
      update: s,
      create: s,
    });
  }
  console.log('[Seeding]: Services seeded.');

  // 3. Seed Doctors
  const defaultAvailability = {
    "Monday": ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"],
    "Tuesday": ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"],
    "Wednesday": ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"],
    "Thursday": ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"],
    "Friday": ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"]
  };

  const doctors = [
    {
      email: 'alex.mercer@luxurydental.com',
      name: 'Dr. Alexander Mercer',
      specialization: 'Implantology & Reconstructive Surgery',
      image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=600',
      bio: 'Graduate of Harvard Dental School with 18+ years of experience restoring complex dentitions using biometric implant systems.',
      experience: 18,
      rating: 4.9,
      availability: JSON.stringify(defaultAvailability),
    },
    {
      email: 'elena.rostova@luxurydental.com',
      name: 'Dr. Elena Rostova',
      specialization: 'Aesthetic & Cosmetic Dentistry',
      image: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=600',
      bio: 'Renowned smile designer specializing in custom porcelain veneers, digital smile makeovers, and ultra-realistic dental art.',
      experience: 12,
      rating: 5.0,
      availability: JSON.stringify(defaultAvailability),
    },
    {
      email: 'marcus.vance@luxurydental.com',
      name: 'Dr. Marcus Vance',
      specialization: 'Orthodontics & Dentofacial Orthopedics',
      image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=600',
      bio: 'Top 1% Diamond Invisalign provider dedicated to creating symmetrical dental alignments for teens and adults.',
      experience: 15,
      rating: 4.8,
      availability: JSON.stringify(defaultAvailability),
    },
  ];

  for (const doc of doctors) {
    await prisma.doctor.upsert({
      where: { email: doc.email },
      update: doc,
      create: doc,
    });
  }
  console.log('[Seeding]: Doctors seeded.');

  // 4. Seed Testimonials
  const testimonials = [
    {
      patientName: 'Victoria Sterling',
      rating: 5,
      comment: 'My smile transformation at Luxury Dental was worth every cent. The 3D Smile Design matched the final veneers exactly!',
      isFeatured: true,
      approved: true,
    },
    {
      patientName: 'Lord Richard Harrison',
      rating: 5,
      comment: 'Absolutely outstanding. The surgery felt like a first-class flight. Painless implant procedure and premium hospitality.',
      isFeatured: true,
      approved: true,
    },
    {
      patientName: 'Emma Watson',
      rating: 5,
      comment: 'The Invisalign therapy corrected my alignment in just 9 months. The team was exceptionally professional and warm.',
      isFeatured: true,
      approved: true,
    },
  ];

  for (const t of testimonials) {
    await prisma.testimonial.create({ data: t });
  }
  console.log('[Seeding]: Testimonials seeded.');

  // 5. Seed Gallery Items (Before/After links)
  const gallery = [
    {
      beforeImage: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=600',
      afterImage: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&q=80&w=600',
      description: 'Porcelain Veneers transformation for severe staining and chipping.',
      category: 'Veneers',
    },
    {
      beforeImage: 'https://images.unsplash.com/photo-1579684389782-64d84b5e901a?auto=format&fit=crop&q=80&w=600',
      afterImage: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&q=80&w=600',
      description: 'Full arch dental implant restoration after root fracture.',
      category: 'Implants',
    },
  ];

  for (const item of gallery) {
    await prisma.galleryItem.create({ data: item });
  }
  console.log('[Seeding]: Smile Gallery items seeded.');

  // 6. Seed Blog Posts
  const blogs = [
    {
      title: 'The Art of Smile Design: Digital Aesthetics in 2026',
      slug: 'the-art-of-smile-design-digital-aesthetics-2026',
      summary: 'Explore how 3D dental mapping and custom porcelain layering are redefining modern dental aesthetics.',
      content: 'Digital smile design allows patients to view their completed dental corrections in 3D prior to any treatment commencing. This article covers the engineering steps behind natural porcelain light-diffusion, matching translucency, and ensuring physiological comfort.',
      image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=600',
      category: 'Aesthetics',
    },
    {
      title: 'Is Invisalign Right For You? A Specialist Guide',
      slug: 'is-invisalign-right-for-you-specialist-guide',
      summary: 'A deep-dive review contrasting clear aligners with classical orthodontics for adult bite correction.',
      content: 'Invisalign aligners utilize SmartTrack polymer sheets to apply continuous gentle forces. This guide reviews daily aligner hygiene, chewing protocols, custom attachment structures, and the final structural retention phase.',
      image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=600',
      category: 'Orthodontics',
    },
  ];

  for (const post of blogs) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: post,
      create: post,
    });
  }
  console.log('[Seeding]: Editorial blog posts seeded.');

  console.log('[Seeding]: Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('[Seeding Error]:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
