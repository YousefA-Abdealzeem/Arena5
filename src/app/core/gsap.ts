import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// نسجّل الـ plugin مرة واحدة بس، وكل التطبيق يستورد من هنا
gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };