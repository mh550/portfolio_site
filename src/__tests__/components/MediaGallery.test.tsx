import { render, screen } from '@testing-library/react';
import MediaGallery from '@/components/projects/MediaGallery';
import type { ProjectMedia } from '@/lib/data';

const portrait = (n: number): ProjectMedia => ({
  type: 'image',
  src: `/shot-${n}.png`,
  alt: `shot ${n}`,
  caption: `caption ${n}`,
  width: 840,
  height: 1720,
});

const unsized: ProjectMedia = { type: 'image', src: '/wide.png', alt: 'wide shot' };

describe('MediaGallery', () => {
  it('renders nothing without media', () => {
    const { container } = render(<MediaGallery media={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders a sized image at its own aspect ratio, uncropped (D29)', () => {
    render(<MediaGallery media={[portrait(1)]} />);
    const img = screen.getByAltText('shot 1');
    expect(img).toHaveAttribute('width', '840');
    expect(img).toHaveAttribute('height', '1720');
    expect(img).toHaveClass('h-auto', 'w-full');
    expect(img).not.toHaveClass('object-cover');
    expect(img.parentElement).not.toHaveClass('aspect-[4/3]');
    expect(screen.getByText('caption 1').tagName).toBe('FIGCAPTION');
  });

  // N1: one landscape screenshot (the n8n canvas) spans the column, so it stays legible from sm up (D105).
  it('spans the full width for a single sized landscape image, and only then', () => {
    const canvas: ProjectMedia = { type: 'image', src: '/canvas.png', alt: 'a canvas', width: 1600, height: 900 };
    const { container } = render(<MediaGallery media={[canvas]} />);
    expect(container.firstElementChild).toHaveClass('grid-cols-1');
    expect(container.firstElementChild).not.toHaveClass('sm:grid-cols-2');
    expect(container.firstElementChild).not.toHaveClass('sm:grid-cols-3');
    expect(screen.getByAltText('a canvas')).toHaveAttribute('sizes', '(max-width: 768px) 100vw, 768px');
    const two = render(<MediaGallery media={[canvas, { ...canvas, src: '/canvas-2.png', alt: 'another' }]} />);
    expect(two.container.firstElementChild).toHaveClass('sm:grid-cols-2');
  });

  it('puts an all-portrait list in one column on phones and three from sm', () => {
    const { container } = render(<MediaGallery media={[portrait(1), portrait(2), portrait(3)]} />);
    expect(container.firstElementChild).toHaveClass('grid-cols-1', 'sm:grid-cols-3');
    expect(container.firstElementChild).not.toHaveClass('sm:grid-cols-2');
  });

  it('renders an item without width/height as before: 4:3 box, object-cover, two columns from sm', () => {
    const { container } = render(<MediaGallery media={[unsized]} />);
    const img = screen.getByAltText('wide shot');
    expect(img).toHaveClass('object-cover');
    expect(img.parentElement).toHaveClass('aspect-[4/3]');
    expect(container.firstElementChild).toHaveClass('grid-cols-1', 'sm:grid-cols-2');
  });

  it('keeps two columns when the list mixes portrait and unsized items', () => {
    const { container } = render(<MediaGallery media={[portrait(1), unsized]} />);
    expect(container.firstElementChild).toHaveClass('sm:grid-cols-2');
  });

  // M5-05: only images are shown uncropped, so a sized video must not turn on the narrow three-column grid.
  it('keeps two columns and the 4:3 box for a sized portrait video', () => {
    const video: ProjectMedia = { type: 'video', src: '/clip.mp4', alt: 'clip', width: 840, height: 1720 };
    const { container } = render(<MediaGallery media={[portrait(1), video]} />);
    expect(container.firstElementChild).toHaveClass('sm:grid-cols-2');
    expect(container.querySelector('video')!.parentElement).toHaveClass('aspect-[4/3]');
  });
});

// M8-02: a gallery clip gets LoopingVideo's pause button and honours reduced motion, like the About clip
describe('MediaGallery video', () => {
  it('renders a video with a pause/play button and no autoplay attribute', () => {
    const video: ProjectMedia = { type: 'video', src: '/clip.mp4', alt: 'clip' };
    const { container } = render(<MediaGallery media={[video]} />);
    expect(container.querySelector('video')).not.toHaveAttribute('autoplay');
    expect(screen.getByRole('button', { name: /video/i })).toBeInTheDocument();
  });
});
