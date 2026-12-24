import Link from 'next/link';
import Image from 'next/image';

function ChooseGameCard({ bg_image_path, title, blurred = false, link = '#' }) {
  const cardContent = (
    // Fixed width, so a long title or a larger browser font can't make one card bigger than the others.
    <div className={`card w-[min(260px,calc(100vw-2rem))] image-full shadow-xl shadow-cyan-700 ${blurred ? 'blur-sm' : 'hover:scale-110 ease-in-out duration-200'}`}>
      <figure>
        <Image src={bg_image_path} alt={`${title} Game`} width={350} height={446} className="w-full h-auto object-cover" />
      </figure>
      <div className="card-body items-center uppercase px-2 pt-6">
        <h2 className="card-title text-[27px] leading-8 font-mono italic font-bold pt-12">{title}</h2>
      </div>
    </div>
  );

  return blurred ? cardContent : (
    <Link href={link}>
      {cardContent}
    </Link>
  );
}

export default ChooseGameCard;
