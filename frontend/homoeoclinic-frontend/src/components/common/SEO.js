import React from 'react';
import { Helmet } from 'react-helmet-async';

const SEO = ({ title, description, keywords, name, type }) => {
  const siteTitle = 'Dr. Azad Homoeopathy Clinic';
  const fullTitle = title ? `${title} | ${siteTitle}` : siteTitle;

  return (
    <Helmet>
      {/* Standard metadata tags */}
      <title>{fullTitle}</title>
      <meta name='description' content={description || "Expert Homoeopathy treatment for chronic diseases by Dr. Azad. Book your appointment today."} />
      {keywords && <meta name='keywords' content={keywords} />}
      
      {/* Facebook tags */}
      <meta property='og:type' content={type || 'website'} />
      <meta property='og:title' content={fullTitle} />
      <meta property='og:description' content={description || "Expert Homoeopathy treatment for chronic diseases by Dr. Azad."} />
      
      {/* Twitter tags */}
      <meta name='twitter:creator' content={name || 'Dr. Azad'} />
      <meta name='twitter:card' content='summary_large_image' />
      <meta name='twitter:title' content={fullTitle} />
      <meta name='twitter:description' content={description || "Expert Homoeopathy treatment for chronic diseases by Dr. Azad."} />
    </Helmet>
  );
};

export default SEO;
