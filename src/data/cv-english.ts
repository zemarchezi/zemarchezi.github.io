// English wording for what comes from Lattes (mostly in Portuguese).
//
// Anything not listed here still appears on /cv/, written exactly as in Lattes.
// Keys must match the Lattes text exactly.

export const terms: Record<string, string> = {
  // Institutions
  'Instituto Nacional de Pesquisas Espaciais': 'National Institute for Space Research (INPE)',
  'Universidade Estadual de Campinas': 'University of Campinas (UNICAMP)',
  'Universidade Federal de Santa Maria': 'Federal University of Santa Maria (UFSM)',
  'UNIVERSIDADE SENAI CIMATEC': 'SENAI CIMATEC University',
  'State-Key Laboratory for Space Weather, NSSC, CAS':
    'China-Brazil Joint Laboratory for Space Weather (INPE / NSSC-CAS)',
  'NASA - Goddard Space Flight Center': 'NASA Goddard Space Flight Center',

  // Journals
  'SPACE WEATHER-THE INTERNATIONAL JOURNAL OF RESEARCH AND APPLICATIONS': 'Space Weather',
  'Journal of Geophysical Research - Machine Learning and Computation':
    'JGR: Machine Learning and Computation',
  'Geoscience Letters (2196--409)': 'Geoscience Letters',
  'Frontiers In Astronomy And Space Sciences': 'Frontiers in Astronomy and Space Sciences',

  'Space Weather-The International Journal of Research and Applications': 'Space Weather',
  'Journal of Geophysical Research-Space Physics': 'Journal of Geophysical Research: Space Physics',
  'Frontiers In Astronomy and Space Sciences': 'Frontiers in Astronomy and Space Sciences',

  // Roles
  'Pesquisador Associado': 'Associate Researcher',
  'Pós Doutorado': 'Postdoctoral Researcher',
  'Pós doc': 'Postdoctoral Researcher',
  'Cientista de dados': 'Data Scientist',
  'Pesquisador de Doutorado': 'Visiting PhD Researcher',

  // Courses
  'Fisica Licenciatura Plena': 'Physics',
  'Geofísica Espacial': 'Space Geophysics',
  'Computação Quântica': 'Quantum Computing',
  'Comunicação Quântica': 'Quantum Communication',

  // Thesis and student project titles
  'Identificação de Pulsações Geomagnéticas Detectadas na Rede de Magnetômetros do Embrace.':
    'Identification of geomagnetic pulsations detected by the Embrace magnetometer network',
  'Predição de Perturbações Geomagnéticas em Baixas Latitudes com Machine Learning e Desenvolvimento de Plataforma Web para Monitoramento em Tempo Real':
    'Machine-learning prediction of low-latitude geomagnetic disturbances and a web platform for real-time monitoring',
  'Estudo e Desenvolvimento de um Instrumento Compacto para Medidas de Campos Elétricos e Magnéticos em Nanossatélites':
    'A compact instrument for measuring electric and magnetic fields on nanosatellites',

  // Awards
  'Travel Award to Partipate on the IUGG general Assembly 2011':
    'Travel award, IUGG General Assembly',
  'Travel Grand Awarded to participate in the ICTP Conference of Earth-Space & Education':
    'Travel grant, ICTP Conference on Earth-Space and Education',
  'Travel grand Awarded to participate in the 3rd IAGA School and the IAPSO-IAMAS-IAGA Joint Assembly 2017':
    'Travel grant, 3rd IAGA School and IAPSO-IAMAS-IAGA Joint Assembly',
  'Bolsa sanduiche programa PrInt/CAPES': 'PrInt/CAPES doctoral sandwich scholarship',
  'Top Downloaded Paper 2018-2019 in JGR Space Physics (Co-author) https://doi.org/10.1029/2018JA026184':
    'Top Downloaded Paper 2018–2019, JGR Space Physics (co-author)',
  '2º Lugar no QHack 2022 Open Hackathon - Quantum Chemistry Challenge':
    '2nd place, QHack 2022 Open Hackathon — Quantum Chemistry Challenge',
  'Grant Awarded to participate in the Geomagnetically Induced Currents and Power Systems Innovation Lab':
    'Grant to attend the Geomagnetically Induced Currents and Power Systems Innovation Lab',
  'GEM Student Poster Competition Winners (orientador / co-autor)':
    'GEM Student Poster Competition winners (as advisor / co-author)',

  // Software and events
  'pyWavelab - suite de ferramentas para análise Wavelet': 'pyWavelab',
  'Miniescola de Física Espacial': 'Space Physics Mini-School',
};

/** Extra line under a position, keyed by "institution as in Lattes|start year". */
export const positionDetails: Record<string, string> = {
  'Instituto Nacional de Pesquisas Espaciais|2025':
    'CNPq Conhecimento Brasil Research Fellow · also teaching in the graduate program in Space Geophysics',
  'Universidade Estadual de Campinas|2024':
    'Institute of Geosciences · Petrobras-funded project on data augmentation and machine learning for rock physics and seismic inversion',
  'University of New Hampshire|2022':
    'NSF EPSCoR project on harnessing big data to improve understanding and prediction of geomagnetically induced currents',
  'State-Key Laboratory for Space Weather, NSSC, CAS|2021':
    'Neural networks for ULF and EMIC wave power estimation in the inner magnetosphere',
  'NASA - Goddard Space Flight Center|2018': 'Advisor: David G. Sibeck',
};

/** Positions left out of the page, same key as above. */
export const hiddenPositions = new Set<string>([
  // Same postdoc as the China-Brazil Joint Laboratory entry.
  'Instituto Nacional de Pesquisas Espaciais|2021',
]);

/** Extra line under a registered software, keyed by its name. */
export const softwareDetails: Record<string, string> = {
  pyGenFit: 'Non-linear curve-fit modeling and coefficient estimation',
  pyGroundMag: 'Processing and analysis of magnetometer-network data for space weather',
  PySatData: 'Processing and analysis of satellite and ground-station data for space weather',
  pyWavelab: 'Suite of wavelet analysis tools for signal processing',
};
