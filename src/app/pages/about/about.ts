import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './about.html',
  styleUrls: ['./about.css']
})
export class AboutComponent {

  // ─── Company Story ───
  story = {
    title: 'Our Story',
    paragraphs: [
      'I am Marwan Mohammed, and this platform is a highlight of my journey at ITI. It represents one of the core projects I developed during my scholarship, where I applied advanced software engineering principles to create a seamless user experience.',
    'This project was built as part of my intensive training, focusing on modern web technologies like Angular and Tailwind CSS. It serves as a practical application of the technical skills and problem-solving strategies I mastered in the lab.',
    'As a Software Developer at ITI, I am committed to building scalable and efficient applications. This work is a testament to my dedication to clean code, professional design, and the rigorous standards of the program.'
  ],
  };

  // ─── Statistics ───
  stats = [
  {
    icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z',
    value: '10.5k',
    label: 'Sellers active our site',
    highlight: false
  },
  {
    icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    value: '33k',
    label: 'Monthly Product Sale',
    highlight: false
  },
  {
    icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z',
    value: '45.5k',
    label: 'Customer active in our site',
    highlight: false
  },
  {
    icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    value: '25k',
    label: 'Annual gross sale in our site',
    highlight: false
  }
];

  // ─── Team Members ───
  team =
    {
      name: 'Marwan Mohamed',
      position: 'Full Stack Developer & Founder',
      image: 'Myphoto1.jpg',
      socials: [
        { icon: 'facebook', url: 'https://www.facebook.com/marwan.mohamed.94849410/' },
        { icon: 'instagram', url: 'https://www.instagram.com/marwan_mohamed11.2/' },
        { icon: 'linkedin', url: 'https://www.linkedin.com/in/marwan-mohamed-593b6920a/' }
      ]
    };

  // ─── Services ───
  services = [
    {
      icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4',
      title: 'FREE AND FAST DELIVERY',
      description: 'Free delivery for all orders over $140'
    },
    {
      icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
      title: '24/7 CUSTOMER SERVICE',
      description: 'Friendly 24/7 customer support'
    },
    {
      icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
      title: 'MONEY BACK GUARANTEE',
      description: 'We return money within 30 days'
    }
  ];

  currentSlide = 0;

  // nextSlide(): void {
  //   this.currentSlide = (this.currentSlide + 1) % this.team.length;
  // }

  // prevSlide(): void {
  //   this.currentSlide = this.currentSlide === 0
  //     ? this.team.length - 1
  //     : this.currentSlide - 1;
  // }

  // goToSlide(index: number): void {
  //   this.currentSlide = index;
  // }
}
