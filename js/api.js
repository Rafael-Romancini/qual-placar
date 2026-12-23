(function (global) {
  'use strict';

  const BASE_URL = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
  const CACHE_PREFIX = 'qualplacar_espn_cache_v25_';
  const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 horas

  const memoryCache = new Map();
  const usedDatesByLeague = new Map();
  const usedSeasonsByClub = new Map();
  const usedClassicSlots = new Set();

  const LEAGUES = [
    { slug: 'bra.1', category: 'brasil', label: 'Brasileirão Série A' },
    { slug: 'bra.copa_do_brazil', category: 'copabr', label: 'Copa do Brasil' },
    { slug: 'conmebol.libertadores', category: 'libertadores', label: 'Copa Libertadores' },
    { slug: 'uefa.champions', category: 'champions', label: 'Champions League' },
    { slug: 'fifa.world', category: 'copa', label: 'Copa do Mundo' }
  ];

  function espnLogoUrl(id) {
    return `https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png`;
  }

  // 25 clubes para o modo "Por Time" (G12 do Brasil + 13 gigantes internacionais)
  const FEATURED_CLUBS = [
    // G12 do Brasil
    { key: 'flamengo', name: 'Flamengo', code: 'FLA', espnId: '819', logo: espnLogoUrl('819'), group: 'brasil', league: 'bra.1', extraLeagues: ['conmebol.libertadores', 'bra.copa_do_brazil'], matchTerms: ['flamengo'], primary: '#C52613', secondary: '#111111', text: '#FFFFFF' },
    { key: 'cruzeiro', name: 'Cruzeiro', code: 'CRU', espnId: '2022', logo: espnLogoUrl('2022'), group: 'brasil', league: 'bra.1', extraLeagues: ['conmebol.libertadores', 'bra.copa_do_brazil'], matchTerms: ['cruzeiro'], primary: '#003DA5', secondary: '#FFFFFF', text: '#FFFFFF' },
    { key: 'palmeiras', name: 'Palmeiras', code: 'PAL', espnId: '2029', logo: espnLogoUrl('2029'), group: 'brasil', league: 'bra.1', extraLeagues: ['conmebol.libertadores', 'bra.copa_do_brazil'], matchTerms: ['palmeiras'], primary: '#006437', secondary: '#FFFFFF', text: '#FFFFFF' },
    { key: 'sao-paulo', name: 'São Paulo', code: 'SAO', espnId: '2026', logo: espnLogoUrl('2026'), group: 'brasil', league: 'bra.1', extraLeagues: ['conmebol.libertadores', 'bra.copa_do_brazil'], matchTerms: ['sao paulo'], primary: '#E31B23', secondary: '#111111', text: '#FFFFFF' },
    { key: 'corinthians', name: 'Corinthians', code: 'COR', espnId: '874', logo: espnLogoUrl('874'), group: 'brasil', league: 'bra.1', extraLeagues: ['conmebol.libertadores', 'bra.copa_do_brazil'], matchTerms: ['corinthians'], primary: '#F5F5F5', secondary: '#111111', text: '#111111' },
    { key: 'santos', name: 'Santos', code: 'SAN', espnId: '2674', logo: espnLogoUrl('2674'), group: 'brasil', league: 'bra.1', fallbackLeague: 'bra.2', extraLeagues: ['conmebol.libertadores', 'bra.copa_do_brazil'], matchTerms: ['santos'], primary: '#F8F8F8', secondary: '#111111', text: '#111111' },
    { key: 'gremio', name: 'Grêmio', code: 'GRE', espnId: '6273', logo: espnLogoUrl('6273'), group: 'brasil', league: 'bra.1', extraLeagues: ['conmebol.libertadores', 'bra.copa_do_brazil'], matchTerms: ['gremio'], primary: '#0D80BF', secondary: '#111111', text: '#FFFFFF' },
    { key: 'internacional', name: 'Internacional', code: 'INT', espnId: '1936', logo: espnLogoUrl('1936'), group: 'brasil', league: 'bra.1', extraLeagues: ['conmebol.libertadores', 'bra.copa_do_brazil'], matchTerms: ['internacional'], primary: '#D91920', secondary: '#FFFFFF', text: '#FFFFFF' },
    { key: 'atletico-mg', name: 'Atlético-MG', code: 'CAM', espnId: '7632', logo: espnLogoUrl('7632'), group: 'brasil', league: 'bra.1', extraLeagues: ['conmebol.libertadores', 'bra.copa_do_brazil'], matchTerms: ['atletico mineiro', 'atletico-mg', 'atletico mg'], primary: '#111111', secondary: '#FFFFFF', text: '#FFFFFF' },
    { key: 'botafogo', name: 'Botafogo', code: 'BOT', espnId: '6086', logo: espnLogoUrl('6086'), group: 'brasil', league: 'bra.1', extraLeagues: ['conmebol.libertadores', 'bra.copa_do_brazil'], matchTerms: ['botafogo'], primary: '#181818', secondary: '#FFFFFF', text: '#FFFFFF' },
    { key: 'fluminense', name: 'Fluminense', code: 'FLU', espnId: '3445', logo: espnLogoUrl('3445'), group: 'brasil', league: 'bra.1', extraLeagues: ['conmebol.libertadores', 'bra.copa_do_brazil'], matchTerms: ['fluminense'], primary: '#8A1538', secondary: '#00613C', text: '#FFFFFF' },
    { key: 'vasco', name: 'Vasco', code: 'VAS', espnId: '3454', logo: espnLogoUrl('3454'), group: 'brasil', league: 'bra.1', extraLeagues: ['bra.copa_do_brazil'], matchTerms: ['vasco'], primary: '#111111', secondary: '#FFFFFF', text: '#FFFFFF' },

    // 13 Gigantes Internacionais
    { key: 'real-madrid', name: 'Real Madrid', code: 'RMA', espnId: '86', logo: espnLogoUrl('86'), group: 'europa', league: 'esp.1', extraLeagues: ['uefa.champions'], matchTerms: ['real madrid'], primary: '#FFFFFF', secondary: '#FEBE10', text: '#1A1A2E' },
    { key: 'barcelona', name: 'Barcelona', code: 'BAR', espnId: '83', logo: espnLogoUrl('83'), group: 'europa', league: 'esp.1', extraLeagues: ['uefa.champions'], matchTerms: ['barcelona'], primary: '#A50044', secondary: '#004D98', text: '#FFFFFF' },
    { key: 'atletico-madrid', name: 'Atlético de Madrid', code: 'ATM', espnId: '1068', logo: espnLogoUrl('1068'), group: 'europa', league: 'esp.1', extraLeagues: ['uefa.champions'], matchTerms: ['atletico madrid', 'atletico de madrid'], primary: '#CB3524', secondary: '#FFFFFF', text: '#FFFFFF' },
    { key: 'man-city', name: 'Manchester City', code: 'MCI', espnId: '382', logo: espnLogoUrl('382'), group: 'europa', league: 'eng.1', extraLeagues: ['uefa.champions'], matchTerms: ['manchester city', 'man city'], primary: '#6CABDD', secondary: '#1C2C5B', text: '#0B1D3A' },
    { key: 'liverpool', name: 'Liverpool', code: 'LIV', espnId: '364', logo: espnLogoUrl('364'), group: 'europa', league: 'eng.1', extraLeagues: ['uefa.champions'], matchTerms: ['liverpool'], primary: '#C8102E', secondary: '#F6EB61', text: '#FFFFFF' },
    { key: 'arsenal', name: 'Arsenal', code: 'ARS', espnId: '359', logo: espnLogoUrl('359'), group: 'europa', league: 'eng.1', extraLeagues: ['uefa.champions'], matchTerms: ['arsenal'], primary: '#EF0107', secondary: '#FFFFFF', text: '#FFFFFF' },
    { key: 'chelsea', name: 'Chelsea', code: 'CHE', espnId: '363', logo: espnLogoUrl('363'), group: 'europa', league: 'eng.1', extraLeagues: ['uefa.champions'], matchTerms: ['chelsea'], primary: '#034694', secondary: '#FFFFFF', text: '#FFFFFF' },
    { key: 'man-united', name: 'Manchester United', code: 'MUN', espnId: '360', logo: espnLogoUrl('360'), group: 'europa', league: 'eng.1', extraLeagues: ['uefa.champions'], matchTerms: ['manchester united', 'man united', 'man utd'], primary: '#DA291C', secondary: '#FBE122', text: '#FFFFFF' },
    { key: 'tottenham', name: 'Tottenham', code: 'TOT', espnId: '367', logo: espnLogoUrl('367'), group: 'europa', league: 'eng.1', extraLeagues: ['uefa.champions'], matchTerms: ['tottenham'], primary: '#FFFFFF', secondary: '#132257', text: '#132257' },
    { key: 'bayern', name: 'Bayern de Munique', code: 'BAY', espnId: '132', logo: espnLogoUrl('132'), group: 'europa', league: 'ger.1', extraLeagues: ['uefa.champions'], matchTerms: ['bayern'], primary: '#DC052D', secondary: '#FFFFFF', text: '#FFFFFF' },
    { key: 'juventus', name: 'Juventus', code: 'JUV', espnId: '111', logo: espnLogoUrl('111'), group: 'europa', league: 'ita.1', extraLeagues: ['uefa.champions'], matchTerms: ['juventus'], primary: '#F5F5F5', secondary: '#111111', text: '#111111' },
    { key: 'inter-milan', name: 'Inter de Milão', code: 'INT', espnId: '110', logo: espnLogoUrl('110'), group: 'europa', league: 'ita.1', extraLeagues: ['uefa.champions'], matchTerms: ['inter milan', 'internazionale', 'inter'], primary: '#010E80', secondary: '#111111', text: '#FFFFFF' },
    { key: 'psg', name: 'PSG', code: 'PSG', espnId: '160', logo: espnLogoUrl('160'), group: 'europa', league: 'fra.1', extraLeagues: ['uefa.champions'], matchTerms: ['paris saint-germain', 'paris saint germain', 'paris sg', 'psg'], primary: '#004170', secondary: '#DA291C', text: '#FFFFFF' }
  ];

  // Clássicos oficiais (Brasil + Europa) para a categoria "🔥 Clássicos" do Modo Livre
  const CLASSIC_RIVALRIES = [
    // Brasil
    { id: 'grenal', name: 'Gre-Nal', teamA: ['gremio'], teamB: ['internacional'], espnId: '6273', leagues: ['bra.1', 'bra.copa_do_brazil', 'conmebol.libertadores'] },
    { id: 'mineiro', name: 'Clássico Mineiro', teamA: ['atletico mineiro', 'atletico-mg', 'atletico mg'], teamB: ['cruzeiro'], espnId: '2022', leagues: ['bra.1', 'bra.copa_do_brazil'] },
    { id: 'derby-paulista', name: 'Derby Paulista', teamA: ['corinthians'], teamB: ['palmeiras'], espnId: '2029', leagues: ['bra.1', 'bra.copa_do_brazil'] },
    { id: 'majestoso', name: 'Majestoso', teamA: ['corinthians'], teamB: ['sao paulo'], espnId: '2026', leagues: ['bra.1', 'bra.copa_do_brazil'] },
    { id: 'choque-rei', name: 'Choque-Rei', teamA: ['palmeiras'], teamB: ['sao paulo'], espnId: '2029', leagues: ['bra.1', 'bra.copa_do_brazil', 'conmebol.libertadores'] },
    { id: 'alvinegro-sp', name: 'Clássico Alvinegro', teamA: ['corinthians'], teamB: ['santos'], espnId: '874', leagues: ['bra.1', 'bra.copa_do_brazil'] },
    { id: 'san-sao', name: 'San-São', teamA: ['santos'], teamB: ['sao paulo'], espnId: '2026', leagues: ['bra.1', 'bra.copa_do_brazil'] },
    { id: 'saudade', name: 'Clássico da Saudade', teamA: ['palmeiras'], teamB: ['santos'], espnId: '2029', leagues: ['bra.1', 'bra.copa_do_brazil', 'conmebol.libertadores'] },
    { id: 'fla-flu', name: 'Fla-Flu', teamA: ['flamengo'], teamB: ['fluminense'], espnId: '819', leagues: ['bra.1', 'bra.copa_do_brazil', 'conmebol.libertadores'] },
    { id: 'milhoes', name: 'Clássico dos Milhões', teamA: ['flamengo'], teamB: ['vasco'], espnId: '819', leagues: ['bra.1', 'bra.copa_do_brazil'] },
    { id: 'rivalidade-rj', name: 'Clássico da Rivalidade', teamA: ['flamengo'], teamB: ['botafogo'], espnId: '819', leagues: ['bra.1', 'bra.copa_do_brazil'] },
    { id: 'vovo', name: 'Clássico Vovô', teamA: ['botafogo'], teamB: ['fluminense'], espnId: '3445', leagues: ['bra.1', 'bra.copa_do_brazil'] },
    { id: 'gigantes-rj', name: 'Clássico dos Gigantes', teamA: ['fluminense'], teamB: ['vasco'], espnId: '3445', leagues: ['bra.1', 'bra.copa_do_brazil'] },
    { id: 'amizade-rj', name: 'Clássico da Amizade', teamA: ['botafogo'], teamB: ['vasco'], espnId: '6086', leagues: ['bra.1', 'bra.copa_do_brazil'] },

    // Internacionais
    { id: 'el-clasico', name: 'El Clásico', teamA: ['real madrid'], teamB: ['barcelona'], espnId: '86', leagues: ['esp.1', 'uefa.champions'] },
    { id: 'derbi-madri', name: 'Dérbi de Madri', teamA: ['real madrid'], teamB: ['atletico madrid', 'atletico de madrid'], espnId: '86', leagues: ['esp.1', 'uefa.champions'] },
    { id: 'north-west', name: 'North West Derby', teamA: ['liverpool'], teamB: ['manchester united', 'man united', 'man utd'], espnId: '364', leagues: ['eng.1'] },
    { id: 'manchester-derby', name: 'Manchester Derby', teamA: ['manchester city', 'man city'], teamB: ['manchester united', 'man united', 'man utd'], espnId: '382', leagues: ['eng.1'] },
    { id: 'north-london', name: 'North London Derby', teamA: ['arsenal'], teamB: ['tottenham'], espnId: '359', leagues: ['eng.1'] },
    { id: 'london-derby', name: 'London Derby', teamA: ['arsenal'], teamB: ['chelsea'], espnId: '359', leagues: ['eng.1'] },
    { id: 'der-klassiker', name: 'Der Klassiker', teamA: ['bayern'], teamB: ['dortmund'], espnId: '132', leagues: ['ger.1', 'uefa.champions'] },
    { id: 'madonnina', name: 'Derby della Madonnina', teamA: ['inter milan', 'internazionale', 'inter'], teamB: ['ac milan', 'milan'], espnId: '110', leagues: ['ita.1', 'uefa.champions'] },
    { id: 'derby-ditalia', name: "Derby d'Italia", teamA: ['juventus'], teamB: ['inter milan', 'internazionale', 'inter'], espnId: '111', leagues: ['ita.1'] },
    { id: 'le-classique', name: 'Le Classique', teamA: ['paris saint-germain', 'paris saint germain', 'paris sg', 'psg'], teamB: ['marseille'], espnId: '160', leagues: ['fra.1'] },
    {
      id: 'brasil-argentina',
      name: 'Superclássico das Américas',
      teamA: ['brazil', 'brasil'],
      teamB: ['argentina'],
      fixedDates: [
        { slug: 'fifa.worldq.conmebol', date: '20250325' },
        { slug: 'fifa.worldq.conmebol', date: '20231121' },
        { slug: 'fifa.worldq.conmebol', date: '20211116' },
        { slug: 'conmebol.america', date: '20210710' },
        { slug: 'conmebol.america', date: '20190702' },
        { slug: 'fifa.friendly', date: '20191115' },
        { slug: 'fifa.friendly', date: '20181016' }
      ]
    }
  ];

  const EXTRA_LEAGUE_LABELS = {
    'bra.1': { category: 'brasil', label: 'Brasileirão Série A' },
    'bra.2': { category: 'brasil', label: 'Brasileirão Série B' },
    'bra.copa_do_brazil': { category: 'copabr', label: 'Copa do Brasil' },
    'conmebol.libertadores': { category: 'libertadores', label: 'Copa Libertadores' },
    'conmebol.america': { category: 'copa', label: 'Copa América' },
    'fifa.worldq.conmebol': { category: 'copa', label: 'Eliminatórias da Copa' },
    'fifa.friendly': { category: 'copa', label: 'Amistoso Internacional' },
    'uefa.champions': { category: 'champions', label: 'Champions League' },
    'esp.1': { category: 'europa', label: 'La Liga' },
    'eng.1': { category: 'europa', label: 'Premier League' },
    'ger.1': { category: 'europa', label: 'Bundesliga' },
    'ita.1': { category: 'europa', label: 'Serie A Italiana' },
    'fra.1': { category: 'europa', label: 'Ligue 1' }
  };

  // G12 do Brasil (normalizados sem acento) para filtrar Brasileirão e Copa do Brasil
  const G12_CLUBS = [
    'flamengo', 'palmeiras', 'sao paulo', 'corinthians', 'gremio',
    'internacional', 'atletico mineiro', 'atletico-mg', 'atletico mg',
    'cruzeiro', 'botafogo', 'fluminense', 'vasco'
  ];

  // Clubes brasileiros (normalizados sem acento) para filtrar a Libertadores
  const BRAZILIAN_CLUBS = [
    'flamengo', 'palmeiras', 'sao paulo', 'corinthians', 'gremio',
    'internacional', 'atletico mineiro', 'atletico-mg', 'atletico mg',
    'cruzeiro', 'botafogo', 'fluminense', 'vasco', 'athletico',
    'atletico paranaense', 'bahia', 'fortaleza', 'bragantino',
    'america mineiro', 'america-mg', 'america mg', 'cuiaba', 'goias',
    'coritiba', 'ceara', 'vitoria', 'sport recife', 'juventude',
    'criciuma', 'mirassol', 'chapecoense', 'parana', 'ponte preta',
    'sao caetano', 'santo andre', 'nautico', 'paysandu', 'guarani',
    'atletico goianiense', 'atletico-go', 'remo'
  ];

  // 13 clubes permitidos na Champions League (pelo menos 1 na partida)
  const CHAMPIONS_ALLOWED_CLUBS = [
    'real madrid',
    'atletico madrid', 'atletico de madrid',
    'barcelona',
    'manchester city', 'man city',
    'liverpool',
    'arsenal',
    'chelsea',
    'manchester united', 'man united', 'man utd',
    'tottenham',
    'bayern',
    'juventus',
    'inter milan', 'internazionale', 'inter de milao',
    'paris saint-germain', 'paris saint germain', 'paris sg', 'psg'
  ];

  function normalizeTeamName(name) {
    return String(name || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function isG12Club(teamName) {
    const n = normalizeTeamName(teamName);
    if (!n) return false;
    if (n === 'santos' || n === 'santos fc') return true;
    return G12_CLUBS.some((club) => n.includes(club));
  }

  function isBrazilianClub(teamName) {
    const n = normalizeTeamName(teamName);
    if (!n) return false;
    if (n === 'santos' || n === 'santos fc') return true;
    return BRAZILIAN_CLUBS.some((club) => n.includes(club));
  }

  function isAllowedChampionsClub(teamName) {
    const n = normalizeTeamName(teamName);
    if (!n) return false;
    if (n === 'inter') return true;
    return CHAMPIONS_ALLOWED_CLUBS.some((club) => n.includes(club));
  }

  // Rivais/clubes grandes por liga europeia para o Modo Por Time (evita jogos obscuros de meio de tabela)
  const EUROPEAN_BIG_RIVALS = {
    'esp.1': ['real madrid', 'barcelona', 'atletico madrid', 'atletico de madrid', 'sevilla', 'valencia', 'athletic', 'real sociedad', 'villarreal', 'betis'],
    'eng.1': ['manchester city', 'man city', 'liverpool', 'arsenal', 'chelsea', 'manchester united', 'man united', 'man utd', 'tottenham', 'newcastle', 'aston villa'],
    'ger.1': ['bayern', 'dortmund', 'leipzig', 'leverkusen', 'frankfurt', 'monchengladbach', 'stuttgart'],
    'ita.1': ['juventus', 'inter', 'internazionale', 'milan', 'napoli', 'roma', 'lazio', 'atalanta', 'fiorentina'],
    'fra.1': ['paris', 'psg', 'marseille', 'lyon', 'monaco', 'lille', 'lens', 'nice']
  };

  function isKnockoutStage(stageText) {
    const s = normalizeTeamName(stageText);
    if (!s || s.includes('fase de grupos')) return false;
    return /final|semi|quartas|oitavas|16 avos|mata-mata|jogo de ida|jogo de volta|playoff/.test(s);
  }

  function isEuropeanBigLeagueMatch(slug, homeName, awayName) {
    const rivals = EUROPEAN_BIG_RIVALS[slug];
    if (!rivals) return true;
    const h = normalizeTeamName(homeName);
    const a = normalizeTeamName(awayName);
    const homeOk = rivals.some((r) => h.includes(r));
    const awayOk = rivals.some((r) => a.includes(r));
    return homeOk && awayOk;
  }

  function passesCompetitionFilter(match, homeFullName, awayFullName) {
    if (match.category === 'brasil' || match.category === 'copabr') {
      return isG12Club(match.home.name) ||
        isG12Club(match.away.name) ||
        isG12Club(homeFullName) ||
        isG12Club(awayFullName);
    }
    if (match.category === 'libertadores') {
      return isBrazilianClub(match.home.name) ||
        isBrazilianClub(match.away.name) ||
        isBrazilianClub(homeFullName) ||
        isBrazilianClub(awayFullName);
    }
    if (match.category === 'champions') {
      const homeGiant = isAllowedChampionsClub(match.home.name) || isAllowedChampionsClub(homeFullName);
      const awayGiant = isAllowedChampionsClub(match.away.name) || isAllowedChampionsClub(awayFullName);
      // Só jogaço: gigante x gigante OU mata-mata com pelo menos 1 gigante
      if (homeGiant && awayGiant) return true;
      if ((homeGiant || awayGiant) && isKnockoutStage(match.stage)) return true;
      return false;
    }
    return true;
  }

  // Amplo acervo de rodadas e mata-matas (2014 a 2026) para o Modo Livre ter centenas de jogos
  const HISTORICAL_DATES = {
    'bra.1': [
      '20251130', '20251019', '20250921', '20250720',
      '20241208', '20241026', '20240818', '20240616',
      '20231206', '20231101', '20230903', '20230709',
      '20221113', '20221016', '20220821',
      '20211209', '20211024', '20210815',
      '20210225', '20201108',
      '20191208', '20191020', '20190818',
      '20181202', '20181021',
      '20171203', '20171022',
      '20161211', '20161016',
      '20151122', '20150809'
    ],
    'bra.copa_do_brazil': [
      '20251109', '20251019', '20250911',
      '20241110', '20241103', '20241020', '20240912',
      '20230924', '20230917', '20230816', '20230713',
      '20221019', '20221012', '20220915', '20220817',
      '20211215', '20211212', '20211027',
      '20210307', '20210228', '20201230',
      '20190918', '20190911', '20190904',
      '20181017', '20181010', '20180926',
      '20170927', '20170907',
      '20161207', '20161123',
      '20151202', '20151125',
      '20141126', '20141105'
    ],
    'conmebol.libertadores': [
      '20251129', '20251029', '20250924', '20250820',
      '20241130', '20241030', '20240925', '20240821',
      '20231104', '20231004', '20230830', '20230809',
      '20221029', '20220907', '20220810', '20220706',
      '20211127', '20210929', '20210818', '20210721',
      '20210130', '20210112',
      '20191123', '20191023', '20190828',
      '20181030', '20181003',
      '20171129', '20171122', '20171101',
      '20160713', '20160518'
    ],
    'uefa.champions': [
      '20250531', '20250507', '20250416', '20250312',
      '20240601', '20240508', '20240417', '20240313',
      '20230610', '20230517', '20230419', '20230315',
      '20220528', '20220504', '20220412', '20220309',
      '20210529', '20210505', '20210414',
      '20200823', '20200814', '20200311',
      '20190601', '20190507', '20190417',
      '20180526', '20180501', '20180411',
      '20170603', '20170308',
      '20160528', '20160504',
      '20150606', '20150512'
    ],
    'fifa.world': [
      '20260719', '20260715', '20260711', '20260704',
      '20221218', '20221217', '20221214', '20221213', '20221210', '20221209', '20221206', '20221205', '20221124',
      '20180715', '20180711', '20180710', '20180707', '20180706', '20180630', '20180615',
      '20140713', '20140709', '20140708', '20140704', '20140628', '20140613'
    ]
  };

  // Hash determinístico simples para variar a escolha de forma uniforme entre dias
  function deterministicHash(n) {
    let x = (n + 0x9e3779b9) | 0;
    x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
    x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
    return (x ^ (x >>> 15)) >>> 0;
  }

  // Classificação automática de dificuldade e pontuação da partida
  function computeDifficulty(match) {
    const currentYear = new Date().getFullYear();
    const age = Math.max(0, currentYear - (match.year || currentYear));
    const stageText = `${match.stage || ''} ${match.fact || ''}`.toLowerCase();

    let score = 50;
    const reasons = [];

    // 1. Peso da competição
    if (match.category === 'copa') {
      score -= 15;
      reasons.push('Copa do Mundo');
    } else if (match.category === 'champions' || match.category === 'libertadores') {
      score -= 5;
    } else if (match.category === 'copabr') {
      score += 4;
      reasons.push('Copa do Brasil');
    } else if (match.category === 'brasil') {
      score += 15;
      reasons.push('Liga nacional');
    }

    // 2. Importância da fase
    if (/\bfinal\b/.test(stageText) && !/semi|quarta|oitava/.test(stageText)) {
      score -= 35;
      reasons.push('Final');
    } else if (/semi|semifinal/.test(stageText)) {
      score -= 22;
      reasons.push('Semifinal');
    } else if (/quarta|quarter|oitava|round of 16|mata-mata|knockout|disputa de 3|1ª fase|2ª fase|3ª fase|playoff/.test(stageText)) {
      score -= 12;
      reasons.push('Mata-mata');
    } else if (match.category === 'copabr') {
      score -= 10;
      reasons.push('Mata-mata');
    } else if (match.category === 'copa' || match.category === 'champions' || match.category === 'libertadores') {
      score += 10;
      reasons.push('Fase de grupos');
    } else {
      score += 14;
      reasons.push('Rodada regular');
    }

    // 3. Antiguidade da partida
    if (age <= 0) {
      score -= 10;
      reasons.push(`${match.year}`);
    } else if (age <= 2) {
      score += 4;
      reasons.push(`${match.year}`);
    } else if (age <= 5) {
      score += 12;
      reasons.push(`${match.year}`);
    } else if (age <= 10) {
      score += 18;
      reasons.push(`${match.year}`);
    } else {
      score += 24;
      reasons.push(`Clássico de ${match.year}`);
    }

    // 4. Ajuste por perfil do placar
    const totalGoals = (match.homeScore || 0) + (match.awayScore || 0);
    const goalDiff = Math.abs((match.homeScore || 0) - (match.awayScore || 0));
    if (goalDiff >= 4 && totalGoals >= 5) {
      score -= 6;
    } else if (totalGoals >= 5 && goalDiff <= 1) {
      score += 5;
    }

    score = Math.max(5, Math.min(100, score));

    let tier, label, icon, basePoints;
    if (score <= 30) {
      tier = 'easy';
      label = 'Fácil';
      icon = '🟢';
      basePoints = 100;
    } else if (score <= 55) {
      tier = 'medium';
      label = 'Médio';
      icon = '🟡';
      basePoints = 200;
    } else if (score <= 78) {
      tier = 'hard';
      label = 'Difícil';
      icon = '🟠';
      basePoints = 300;
    } else {
      tier = 'legend';
      label = 'Lendário';
      icon = '🔴';
      basePoints = 500;
    }

    return {
      score,
      tier,
      label,
      icon,
      basePoints,
      reason: reasons.slice(0, 3).join(' • ')
    };
  }

  function fetchWithTimeout(url, timeoutMs) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : null;

    return fetch(url, controller ? { signal: controller.signal } : undefined)
      .finally(() => {
        if (timer) window.clearTimeout(timer);
      });
  }

  async function fetchJson(url) {
    try {
      const res = await fetchWithTimeout(url, 8000);
      if (!res.ok) {
        console.warn(`[QualPlacar API] HTTP ${res.status} em ${url}`);
        return null;
      }
      return await res.json();
    } catch (err) {
      console.warn('[QualPlacar API] Erro de rede em:', url, err);
      return null;
    }
  }

  function toBrtYMD(isoOrDate) {
    const dt = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
    if (Number.isNaN(dt.getTime())) return null;
    const brt = new Date(dt.getTime() - (3 * 60 * 60 * 1000));
    const y = brt.getUTCFullYear();
    const m = String(brt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(brt.getUTCDate()).padStart(2, '0');
    return `${y}${m}${d}`;
  }

  function toYMD(isoOrDate) {
    const dt = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
    if (Number.isNaN(dt.getTime())) return null;
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    return `${y}${m}${d}`;
  }

  function normalizeHex(color, fallback) {
    if (!color || typeof color !== 'string') return fallback;
    const clean = color.replace(/^#/, '').trim();
    return /^[0-9a-fA-F]{6}$/.test(clean) ? `#${clean}` : fallback;
  }

  function getContrastText(hex) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.62 ? '#111111' : '#FFFFFF';
  }

  function formatDateBR(isoString) {
    if (!isoString) return '';
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return '';
    return dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  // Infere a fase exata da Copa do Mundo pela data quando o /scoreboard da ESPN omite seasonType
  function inferWorldCupPhaseByYmd(ymd) {
    if (!ymd) return '';
    const d = Number(ymd);
    if (Number.isNaN(d)) return '';

    // Copa 2014 (Brasil)
    if (d >= 20140612 && d <= 20140626) return 'Fase de Grupos';
    if (d >= 20140628 && d <= 20140701) return 'Oitavas de Final';
    if (d >= 20140704 && d <= 20140705) return 'Quartas de Final';
    if (d >= 20140708 && d <= 20140709) return 'Semifinal';
    if (d === 20140712) return 'Disputa de 3º Lugar';
    if (d === 20140713) return 'Final';

    // Copa 2018 (Rússia)
    if (d >= 20180614 && d <= 20180628) return 'Fase de Grupos';
    if (d >= 20180630 && d <= 20180703) return 'Oitavas de Final';
    if (d >= 20180706 && d <= 20180707) return 'Quartas de Final';
    if (d >= 20180710 && d <= 20180711) return 'Semifinal';
    if (d === 20180714) return 'Disputa de 3º Lugar';
    if (d === 20180715) return 'Final';

    // Copa 2022 (Catar)
    if (d >= 20221120 && d <= 20221202) return 'Fase de Grupos';
    if (d >= 20221203 && d <= 20221206) return 'Oitavas de Final';
    if (d >= 20221209 && d <= 20221210) return 'Quartas de Final';
    if (d >= 20221213 && d <= 20221214) return 'Semifinal';
    if (d === 20221217) return 'Disputa de 3º Lugar';
    if (d === 20221218) return 'Final';

    // Copa 2026 (América do Norte)
    if (d >= 20260611 && d <= 20260627) return 'Fase de Grupos';
    if (d >= 20260628 && d <= 20260703) return '16 avos de Final';
    if (d >= 20260704 && d <= 20260707) return 'Oitavas de Final';
    if (d >= 20260709 && d <= 20260711) return 'Quartas de Final';
    if (d >= 20260714 && d <= 20260715) return 'Semifinal';
    if (d === 20260718) return 'Disputa de 3º Lugar';
    if (d === 20260719) return 'Final';

    return '';
  }

  // Traduz e remove qualquer spoiler (vencedor, agregado, pênaltis) dos campos de fase da ESPN
  function sanitizeStageHeadline(event, comp, leagueMeta, ymd, dateBR) {
    const notesText = Array.isArray(comp.notes)
      ? comp.notes.map((n) => (n && n.headline) || '').join(' ')
      : '';
    const legSource = notesText.toLowerCase();

    // Usa APENAS campos específicos da partida (nunca leagueSeasonType ou nome do torneio, que pode conter "Finals")
    const phaseSources = [
      event.seasonType && event.seasonType.name,
      event.seasonType && event.seasonType.abbreviation,
      notesText,
      comp.series && comp.series.title,
      comp.stage && comp.stage.name,
      comp.type && comp.type.text
    ].filter(Boolean).join(' ').toLowerCase();

    let leg = '';
    if (/\b(1st|first)\s+leg\b|leg\s*1|jogo de ida/.test(legSource)) {
      leg = 'Jogo de Ida';
    } else if (/\b(2nd|second)\s+leg\b|leg\s*2|jogo de volta/.test(legSource)) {
      leg = 'Jogo de Volta';
    }

    let phase = '';
    if (/group[\s-]?stage|fase de grupos|group\s+[a-l]\b/.test(phaseSources)) {
      phase = 'Fase de Grupos';
    } else if (/third[\s-]?place|3rd[\s-]?place|terceiro lugar/.test(phaseSources)) {
      phase = 'Disputa de 3º Lugar';
    } else if (/semi[\s-]?final/.test(phaseSources)) {
      phase = 'Semifinal';
    } else if (/quarter[\s-]?final|quartas/.test(phaseSources)) {
      phase = 'Quartas de Final';
    } else if (/round[\s-]?of[\s-]?16|oitavas/.test(phaseSources)) {
      phase = 'Oitavas de Final';
    } else if (/round[\s-]?of[\s-]?32|16[\s-]?avos/.test(phaseSources)) {
      phase = '16 avos de Final';
    } else if (/play[\s-]?off/.test(phaseSources)) {
      phase = 'Playoffs';
    } else if (/(?:^|[\s\-_\/])final(?:$|[\s\-_\/])/.test(phaseSources)) {
      phase = 'Final';
    } else if (/third[\s-]?round|3rd[\s-]?round/.test(phaseSources)) {
      phase = '3ª Fase';
    } else if (/second[\s-]?round|2nd[\s-]?round/.test(phaseSources)) {
      phase = '2ª Fase';
    } else if (/first[\s-]?round|1st[\s-]?round/.test(phaseSources)) {
      phase = '1ª Fase';
    }

    if (!phase && leagueMeta && leagueMeta.category === 'copa') {
      phase = inferWorldCupPhaseByYmd(ymd);
    }

    if (phase && leg) {
      return `${phase} • ${leg}`;
    }
    if (phase) {
      return phase;
    }
    if (leg) {
      return `Mata-Mata • ${leg}`;
    }

    return dateBR ? `Disputado em ${dateBR}` : 'Partida oficial';
  }

  // Separa gols do jogo de cobranças de disputa de pênaltis quando a ESPN mistura tudo em comp.details
  function splitMatchAndShootoutScorers(homeList, awayList, homeScore, awayScore, hasShootoutFlag) {
    const regularHome = [];
    const regularAway = [];
    const penHome = [];
    const penAway = [];

    function processSide(list, expectedGoals, regOut, penOut) {
      const explicitReg = [];
      const explicitPen = [];

      list.forEach((item) => {
        if (item.isShootout) {
          explicitPen.push(item.cleanName);
        } else {
          explicitReg.push(item);
        }
      });

      // Se a ESPN marcou cobranças da disputa como penaltyKick comum após o fim (ex: Libertadores sem prorrogação)
      if (explicitPen.length === 0 && (hasShootoutFlag || explicitReg.length > expectedGoals)) {
        const overflow = explicitReg.length - expectedGoals;
        if (overflow > 0) {
          let moved = 0;
          // Move de trás para frente as cobranças de pênalti excedentes para a disputa de pênaltis
          for (let i = explicitReg.length - 1; i >= 0; i--) {
            if (moved < overflow && explicitReg[i].isPenalty) {
              explicitPen.unshift(explicitReg[i].cleanName);
              explicitReg.splice(i, 1);
              moved += 1;
            }
          }
        }
      }

      explicitReg.forEach((item) => regOut.push(item.entry));
      explicitPen.forEach((name) => penOut.push(name));
    }

    processSide(homeList, homeScore, regularHome, penHome);
    processSide(awayList, awayScore, regularAway, penAway);

    return {
      scorers: { home: regularHome, away: regularAway },
      shootoutScorers: { home: penHome, away: penAway }
    };
  }

  function parseEvent(event, leagueMeta, leagueSeasonType, options) {
    const comp = event && event.competitions && event.competitions[0];
    if (!comp) return null;

    const statusType = comp.status && comp.status.type;
    if (!statusType || !statusType.completed) return null;

    const competitors = comp.competitors || [];
    const homeComp = competitors.find((c) => c.homeAway === 'home');
    const awayComp = competitors.find((c) => c.homeAway === 'away');
    if (!homeComp || !awayComp) return null;

    const rawHomeScore = homeComp.score && typeof homeComp.score === 'object' ? homeComp.score.value : homeComp.score;
    const rawAwayScore = awayComp.score && typeof awayComp.score === 'object' ? awayComp.score.value : awayComp.score;
    const homeScore = parseInt(rawHomeScore, 10);
    const awayScore = parseInt(rawAwayScore, 10);
    if (Number.isNaN(homeScore) || Number.isNaN(awayScore)) return null;

    const homeTeam = homeComp.team || {};
    const awayTeam = awayComp.team || {};

    const homePrimary = normalizeHex(homeTeam.color, '#1e293b');
    const homeSecondary = normalizeHex(homeTeam.alternateColor, '#ffffff');
    const awayPrimary = normalizeHex(awayTeam.color, '#334155');
    const awaySecondary = normalizeHex(awayTeam.alternateColor, '#ffffff');

    const venue = comp.venue || {};
    const stadiumParts = [venue.fullName, venue.address && venue.address.city].filter(Boolean);
    const stadium = stadiumParts.length ? stadiumParts.join(', ') : 'Estádio não informado';

    const matchDate = new Date(event.date || comp.date || Date.now());
    const year = Number.isNaN(matchDate.getTime()) ? new Date().getFullYear() : matchDate.getFullYear();
    const dateBR = formatDateBR(event.date || comp.date);

    const rawHomeScorers = [];
    const rawAwayScorers = [];
    const seenHome = new Set();
    const seenAway = new Set();
    const details = Array.isArray(comp.details) ? comp.details : [];

    details.forEach((d) => {
      if (!d || !d.scoringPlay) return;
      const athlete = (d.participants && d.participants[0] && d.participants[0].athlete) ||
        (d.athletesInvolved && d.athletesInvolved[0]);
      const name = (athlete && (athlete.displayName || athlete.shortName)) || 'Gol';
      const clock = d.clock && d.clock.displayValue
        ? ` (${d.clock.displayValue}${d.ownGoal ? ' contra' : d.penaltyKick ? ' pên.' : ''})`
        : '';
      const entry = `${name}${clock}`;
      const teamId = d.team && String(d.team.id);
      const item = {
        entry,
        cleanName: name,
        isShootout: Boolean(d.shootout),
        isPenalty: Boolean(d.penaltyKick)
      };

      if (teamId === String(homeTeam.id) && !seenHome.has(entry)) {
        seenHome.add(entry);
        rawHomeScorers.push(item);
      } else if (teamId === String(awayTeam.id) && !seenAway.has(entry)) {
        seenAway.add(entry);
        rawAwayScorers.push(item);
      }
    });

    const hasShootout = homeComp.shootoutScore != null || awayComp.shootoutScore != null;
    const split = splitMatchAndShootoutScorers(rawHomeScorers, rawAwayScorers, homeScore, awayScore, hasShootout);
    const shootoutScore = hasShootout
      ? { home: parseInt(homeComp.shootoutScore, 10) || 0, away: parseInt(awayComp.shootoutScore, 10) || 0 }
      : null;

    // Não exibimos aviso de pênaltis/prorrogação para não entregar que houve empate
    const note = '';
    const matchYmd = toBrtYMD(event.date || comp.date) || toYMD(event.date || comp.date);
    const stage = sanitizeStageHeadline(event, comp, leagueMeta, matchYmd, dateBR);

    const attendance = comp.attendance ? ` com público de ${Number(comp.attendance).toLocaleString('pt-BR')} torcedores` : '';
    const fact = dateBR
      ? `Partida oficial de ${leagueMeta.label} disputada em ${dateBR}${attendance}.`
      : `Partida oficial de ${leagueMeta.label} obtida via ESPN.`;

    const homeLogo = homeTeam.logo || (homeTeam.logos && homeTeam.logos[0] && homeTeam.logos[0].href) || '';
    const awayLogo = awayTeam.logo || (awayTeam.logos && awayTeam.logos[0] && awayTeam.logos[0].href) || '';

    const matchObj = {
      id: `espn-${leagueMeta.slug}-${event.id}`,
      eventId: String(event.id),
      leagueSlug: leagueMeta.slug,
      ymd: toBrtYMD(event.date || comp.date) || toYMD(event.date || comp.date),
      homeTeamId: homeTeam.id ? String(homeTeam.id) : '',
      awayTeamId: awayTeam.id ? String(awayTeam.id) : '',
      source: 'espn',
      category: leagueMeta.category,
      competition: leagueMeta.label,
      year,
      dateBR,
      stage,
      note,
      stadium,
      home: {
        name: homeTeam.shortDisplayName || homeTeam.displayName || 'Mandante',
        code: (homeTeam.abbreviation || 'MAN').slice(0, 4).toUpperCase(),
        logo: homeLogo,
        primary: homePrimary,
        secondary: homeSecondary,
        text: getContrastText(homePrimary)
      },
      away: {
        name: awayTeam.shortDisplayName || awayTeam.displayName || 'Visitante',
        code: (awayTeam.abbreviation || 'VIS').slice(0, 4).toUpperCase(),
        logo: awayLogo,
        primary: awayPrimary,
        secondary: awaySecondary,
        text: getContrastText(awayPrimary)
      },
      homeScore,
      awayScore,
      scorers: split.scorers,
      shootoutScorers: split.shootoutScorers,
      shootoutScore,
      fact
    };

    if (!options || !options.skipCompetitionFilter) {
      if (!passesCompetitionFilter(matchObj, homeTeam.displayName, awayTeam.displayName)) {
        return null;
      }
    }

    matchObj.difficulty = computeDifficulty(matchObj);
    return matchObj;
  }

  function extractSpreadCalendarDates(scoreboardJson, maxCount) {
    const leaguesArr = scoreboardJson && scoreboardJson.leagues;
    const calendar = leaguesArr && leaguesArr[0] && leaguesArr[0].calendar;
    if (!Array.isArray(calendar)) return [];

    const nowMs = Date.now() - (1000 * 60 * 60 * 6);
    const pastDates = [];
    const seen = new Set();

    calendar.forEach((item) => {
      const iso = typeof item === 'string' ? item : (item && (item.startDate || item.value));
      if (!iso) return;
      const ms = Date.parse(iso);
      if (!Number.isNaN(ms) && ms < nowMs) {
        const ymd = toYMD(iso);
        if (ymd && !seen.has(ymd)) {
          seen.add(ymd);
          pastDates.push({ ms, ymd });
        }
      }
    });

    pastDates.sort((a, b) => a.ms - b.ms);
    if (pastDates.length <= maxCount) {
      return pastDates.map((p) => p.ymd);
    }

    const picked = [];
    for (let i = 0; i < maxCount; i++) {
      const idx = Math.round((i * (pastDates.length - 1)) / (maxCount - 1));
      picked.push(pastDates[idx].ymd);
    }
    return picked;
  }

  function readSessionCache(key) {
    if (memoryCache.has(key)) return memoryCache.get(key);
    try {
      const raw = window.sessionStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
      memoryCache.set(key, parsed.data);
      return parsed.data;
    } catch (_) {
      return null;
    }
  }

  function writeSessionCache(key, data) {
    memoryCache.set(key, data);
    try {
      window.sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify({
        ts: Date.now(),
        data
      }));
    } catch (_) {}
  }

  function shuffleCopy(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function clearCache() {
    memoryCache.clear();
    usedDatesByLeague.clear();
    try {
      LEAGUES.forEach((l) => window.sessionStorage.removeItem(CACHE_PREFIX + l.slug));
    } catch (_) {}
  }

  // Temporadas encerradas usadas no Desafio Diário (Europa mais recente: 2022–2025)
  const DAILY_BR_SEASONS = [2025, 2024, 2023, 2022, 2021, 2020, 2019];
  const DAILY_EU_SEASONS = [2025, 2024, 2023, 2022];

  // DESAFIO DIÁRIO: 100% determinístico e igual para todos os jogadores no mesmo dia,
  // sorteando entre milhares de jogos reais (2014–2025) sem depender de lista fixa pequena.
  async function getDailyMatch(dayNumber) {
    const cacheKey = `daily_${dayNumber}`;
    const cached = readSessionCache(cacheKey);
    if (cached) return { match: cached, source: 'espn' };

    const worldCupDates = HISTORICAL_DATES['fifa.world'] || [];

    for (let attempt = 0; attempt < 8; attempt++) {
      const seed = deterministicHash(dayNumber * 97 + attempt * 13);

      // ~15% dos dias são jogos de Copa do Mundo (2014, 2018, 2022, 2026)
      if (attempt === 0 && (seed % 7 === 0) && worldCupDates.length > 0) {
        const wcDate = worldCupDates[deterministicHash(dayNumber * 17) % worldCupDates.length];
        const wcMeta = LEAGUES.find((l) => l.slug === 'fifa.world');
        const json = await fetchJson(`${BASE_URL}/fifa.world/scoreboard?dates=${wcDate}`);
        if (json && Array.isArray(json.events)) {
          const leagueSeasonType = json.leagues && json.leagues[0] && json.leagues[0].season && json.leagues[0].season.type && json.leagues[0].season.type.name;
          const parsed = json.events
            .map((ev) => parseEvent(ev, wcMeta, leagueSeasonType))
            .filter(Boolean)
            .sort((a, b) => a.id.localeCompare(b.id));

          if (parsed.length > 0) {
            const chosen = parsed[deterministicHash(dayNumber * 31) % parsed.length];
            writeSessionCache(cacheKey, chosen);
            return { match: chosen, source: 'espn' };
          }
        }
      }

      // Escolhe deterministicamente 1 dos 25 clubes + 1 temporada encerrada + 1 das 5 competições principais
      const club = FEATURED_CLUBS[seed % FEATURED_CLUBS.length];
      const seasonPool = club.group === 'europa' ? DAILY_EU_SEASONS : DAILY_BR_SEASONS;
      const season = seasonPool[deterministicHash(dayNumber * 53 + attempt * 7) % seasonPool.length];

      const clubLeagues = club.group === 'brasil'
        ? ['bra.1', 'bra.copa_do_brazil', 'conmebol.libertadores']
        : ['uefa.champions'];
      const slug = clubLeagues[deterministicHash(dayNumber * 19 + attempt * 11) % clubLeagues.length];

      const metaInfo = EXTRA_LEAGUE_LABELS[slug] || { category: 'brasil', label: slug };
      const leagueMeta = { slug, category: metaInfo.category, label: metaInfo.label };

      const json = await fetchJson(`${BASE_URL}/${slug}/teams/${club.espnId}/schedule?season=${season}`);
      if (!json || !Array.isArray(json.events)) continue;

      const leagueSeasonType = json.league && json.league.season && json.league.season.type && json.league.season.type.name;
      // Na Champions, mantém o filtro "Só Jogaço" (gigante x gigante ou mata-mata)
      const skipFilter = slug !== 'uefa.champions';
      const parsed = json.events
        .map((ev) => parseEvent(ev, leagueMeta, leagueSeasonType, { skipCompetitionFilter: skipFilter }))
        .filter(Boolean)
        .sort((a, b) => a.id.localeCompare(b.id));

      if (parsed.length > 0) {
        const chosen = parsed[deterministicHash(dayNumber * 41 + attempt) % parsed.length];
        writeSessionCache(cacheKey, chosen);
        return { match: chosen, source: 'espn' };
      }
    }

    // Fallback offline determinístico (também igual para todos)
    const fallbackAll = (global.QualPlacar.MATCHES || []).map((m) => ({
      ...m,
      difficulty: m.difficulty || computeDifficulty(m)
    }));
    const idx = deterministicHash(dayNumber) % fallbackAll.length;
    return { match: fallbackAll[idx], source: 'offline' };
  }

  async function fetchLeagueMatches(leagueMeta, forceMore) {
    const cached = readSessionCache(leagueMeta.slug) || [];
    if (!forceMore && cached.length > 0) {
      return cached;
    }

    const collected = cached.slice();
    const seenIds = new Set(collected.map((m) => m.id));
    let usedSet = usedDatesByLeague.get(leagueMeta.slug);
    if (!usedSet) {
      usedSet = new Set();
      usedDatesByLeague.set(leagueMeta.slug, usedSet);
    }

    function ingestEvents(json) {
      if (!json || !Array.isArray(json.events)) return;
      const leagueSeasonType = json.leagues && json.leagues[0] && json.leagues[0].season && json.leagues[0].season.type && json.leagues[0].season.type.name;
      json.events.forEach((ev) => {
        const parsed = parseEvent(ev, leagueMeta, leagueSeasonType);
        if (parsed && !seenIds.has(parsed.id)) {
          seenIds.add(parsed.id);
          collected.push(parsed);
        }
      });
    }

    let seasonDates = [];
    if (!forceMore) {
      const baseJson = await fetchJson(`${BASE_URL}/${leagueMeta.slug}/scoreboard`);
      ingestEvents(baseJson);
      seasonDates = extractSpreadCalendarDates(baseJson, 3);
    }

    // Sorteia 6 datas históricas ainda não visitadas (de 2014 a 2026) para garantir alta variedade de anos
    const allHist = HISTORICAL_DATES[leagueMeta.slug] || [];
    let unvisitedHist = allHist.filter((d) => !usedSet.has(d));
    if (unvisitedHist.length === 0) {
      usedSet.clear();
      unvisitedHist = allHist;
    }

    const histBatch = shuffleCopy(unvisitedHist).slice(0, 6);
    const uniqueDates = Array.from(new Set([...seasonDates, ...histBatch]));
    uniqueDates.forEach((d) => usedSet.add(d));

    if (uniqueDates.length > 0) {
      const dayPayloads = await Promise.all(
        uniqueDates.map((ymd) => fetchJson(`${BASE_URL}/${leagueMeta.slug}/scoreboard?dates=${ymd}`))
      );
      dayPayloads.forEach(ingestEvents);
    }

    if (collected.length > 0) {
      writeSessionCache(leagueMeta.slug, collected);
    }

    return collected;
  }

  function matchesAnyTerm(teamName, terms) {
    const n = normalizeTeamName(teamName);
    if (!n) return false;
    return terms.some((t) => {
      if (t === 'santos') return n === 'santos' || n === 'santos fc';
      if (t === 'inter') return n === 'inter' || n === 'inter milan' || n === 'internazionale';
      if (t === 'milan') return n === 'milan' || n === 'ac milan';
      return n.includes(t);
    });
  }

  function findClassicRivalry(homeName, awayName) {
    for (const r of CLASSIC_RIVALRIES) {
      const aHome = matchesAnyTerm(homeName, r.teamA) && matchesAnyTerm(awayName, r.teamB);
      const bHome = matchesAnyTerm(homeName, r.teamB) && matchesAnyTerm(awayName, r.teamA);
      if (aHome || bHome) return r;
    }
    return null;
  }

  // MODO LIVRE — 🔥 Clássicos: busca apenas confrontos diretos entre grandes rivais na API da ESPN
  async function getClassicMatches(forceMore) {
    const cacheKey = 'classic_matches_pool';
    const cached = readSessionCache(cacheKey) || [];
    if (!forceMore && cached.length > 0) {
      return { matches: cached, source: 'espn' };
    }

    const collected = cached.slice();
    const seenIds = new Set(collected.map((m) => m.id));
    const seasons = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];

    // Monta pares (clássico + temporada/data) ainda não consultados para garantir variedade
    const allSlots = [];
    function pushAllSlots() {
      CLASSIC_RIVALRIES.forEach((r) => {
        if (Array.isArray(r.fixedDates)) {
          r.fixedDates.forEach((fd) => {
            const key = `${r.id}_${fd.date}`;
            if (!usedClassicSlots.has(key)) {
              allSlots.push({ key, rivalry: r, fixedDate: fd });
            }
          });
        } else {
          seasons.forEach((season) => {
            const key = `${r.id}_${season}`;
            if (!usedClassicSlots.has(key)) {
              allSlots.push({ key, rivalry: r, season });
            }
          });
        }
      });
    }

    pushAllSlots();
    if (allSlots.length === 0) {
      usedClassicSlots.clear();
      pushAllSlots();
    }

    // Mistura clássicos brasileiros e internacionais no lote
    const batch = shuffleCopy(allSlots).slice(0, 8);
    batch.forEach((slot) => usedClassicSlots.add(slot.key));

    const requests = [];
    batch.forEach((slot) => {
      const { rivalry, season, fixedDate } = slot;
      if (fixedDate) {
        const metaInfo = EXTRA_LEAGUE_LABELS[fixedDate.slug] || { category: 'copa', label: 'Seleções' };
        const leagueMeta = { slug: fixedDate.slug, category: metaInfo.category, label: metaInfo.label };
        requests.push(
          fetchJson(`${BASE_URL}/${fixedDate.slug}/scoreboard?dates=${fixedDate.date}`)
            .then((json) => ({ json, leagueMeta, rivalry }))
        );
      } else {
        const slug = rivalry.leagues[0]; // Liga principal garante 2 clássicos por temporada (turno e returno)
        const metaInfo = EXTRA_LEAGUE_LABELS[slug] || { category: 'brasil', label: slug };
        const leagueMeta = { slug, category: metaInfo.category, label: metaInfo.label };
        requests.push(
          fetchJson(`${BASE_URL}/${slug}/teams/${rivalry.espnId}/schedule?season=${season}`)
            .then((json) => ({ json, leagueMeta, rivalry }))
        );
      }
    });

    const payloads = await Promise.all(requests);
    payloads.forEach(({ json, leagueMeta, rivalry }) => {
      if (!json || !Array.isArray(json.events)) return;
      const leagueSeasonType = json.league && json.league.season && json.league.season.type && json.league.season.type.name;
      json.events.forEach((ev) => {
        const parsed = parseEvent(ev, leagueMeta, leagueSeasonType, { skipCompetitionFilter: true });
        if (!parsed || seenIds.has(parsed.id)) return;
        const matched = findClassicRivalry(parsed.home.name, parsed.away.name);
        if (matched && matched.id === rivalry.id) {
          parsed.derbyName = rivalry.name;
          parsed.stage = `🔥 ${rivalry.name} • ${parsed.stage}`;
          seenIds.add(parsed.id);
          collected.push(parsed);
        }
      });
    });

    if (collected.length > 0) {
      writeSessionCache(cacheKey, collected);
      return { matches: collected, source: 'espn' };
    }

    // Fallback offline: apenas os clássicos reais da base local
    const fallbackClassics = (global.QualPlacar.MATCHES || [])
      .filter((m) => Boolean(findClassicRivalry(m.home.name, m.away.name)))
      .map((m) => {
        const r = findClassicRivalry(m.home.name, m.away.name);
        return {
          ...m,
          derbyName: r ? r.name : '',
          stage: r ? `🔥 ${r.name} • ${m.stage}` : m.stage,
          difficulty: m.difficulty || computeDifficulty(m)
        };
      });

    return {
      matches: fallbackClassics,
      source: 'offline'
    };
  }

  // MODO LIVRE: chama a API das 5 competições (ou da competição filtrada)
  async function getMatchesByCategory(category, forceMore) {
    if (category === 'classicos') {
      return getClassicMatches(Boolean(forceMore));
    }

    const targetLeagues = category === 'all'
      ? LEAGUES
      : LEAGUES.filter((l) => l.category === category);

    const results = await Promise.all(targetLeagues.map((l) => fetchLeagueMatches(l, Boolean(forceMore))));
    const merged = results.flat();

    if (merged.length > 0) {
      return { matches: merged, source: 'espn' };
    }

    const fallbackAll = (global.QualPlacar.MATCHES || []).map((m) => ({
      ...m,
      difficulty: m.difficulty || computeDifficulty(m)
    }));
    const fallbackFiltered = category === 'all'
      ? fallbackAll
      : fallbackAll.filter((m) => m.category === category);

    return {
      matches: fallbackFiltered.length ? fallbackFiltered : fallbackAll,
      source: 'offline'
    };
  }

  // Carrega IDs e escudos oficiais dos 25 clubes diretamente da API da ESPN
  async function getFeaturedClubs() {
    const cacheKey = 'featured_clubs_directory';
    const cached = readSessionCache(cacheKey);
    if (cached && cached.length === FEATURED_CLUBS.length) {
      return cached;
    }

    const leagueSlugs = ['bra.1', 'bra.2', 'esp.1', 'eng.1', 'ger.1', 'ita.1', 'fra.1'];
    const payloads = await Promise.all(
      leagueSlugs.map((slug) => fetchJson(`${BASE_URL}/${slug}/teams`))
    );

    const teamsByLeague = new Map();
    leagueSlugs.forEach((slug, idx) => {
      const json = payloads[idx];
      const list = json && json.sports && json.sports[0] && json.sports[0].leagues && json.sports[0].leagues[0] && json.sports[0].leagues[0].teams;
      const normalized = Array.isArray(list) ? list.map((item) => item.team || item).filter(Boolean) : [];
      teamsByLeague.set(slug, normalized);
    });

    const enriched = FEATURED_CLUBS.map((club) => {
      const searchSlugs = [club.league, club.fallbackLeague].filter(Boolean);
      let found = null;
      let resolvedLeague = club.league;

      for (const slug of searchSlugs) {
        const list = teamsByLeague.get(slug) || [];
        found = list.find((t) => {
          const dn = normalizeTeamName(t.displayName);
          const sn = normalizeTeamName(t.shortDisplayName);
          const nm = normalizeTeamName(t.name);
          return club.matchTerms.some((term) => {
            if (term === 'santos') return dn === 'santos' || sn === 'santos' || dn === 'santos fc';
            if (term === 'inter') return dn === 'inter milan' || sn === 'inter' || nm === 'inter' || dn.includes('internazionale');
            return dn.includes(term) || sn.includes(term) || nm.includes(term);
          });
        });
        if (found) {
          resolvedLeague = slug;
          break;
        }
      }

      const espnId = found ? String(found.id) : (club.espnId || '');
      const logo = (found && found.logos && found.logos[0] && found.logos[0].href) ||
        (found && found.logo) ||
        club.logo ||
        (espnId ? espnLogoUrl(espnId) : '');

      return {
        ...club,
        espnId,
        resolvedLeague,
        logo
      };
    });

    const verifiedCount = enriched.filter((c) => c.espnId).length;
    if (verifiedCount === FEATURED_CLUBS.length) {
      writeSessionCache(cacheKey, enriched);
    }
    return enriched;
  }

  function clubMatchesTeamName(club, teamName) {
    const n = normalizeTeamName(teamName);
    if (!n) return false;
    return club.matchTerms.some((term) => {
      if (term === 'santos') return n === 'santos' || n === 'santos fc';
      if (term === 'inter') return n === 'inter' || n === 'inter milan' || n === 'internazionale';
      return n.includes(term);
    });
  }

  // MODO POR TIME: busca jogos finalizados exclusivamente do clube escolhido em várias temporadas
  async function getMatchesForClub(clubKey, forceMore) {
    const clubs = await getFeaturedClubs();
    const club = clubs.find((c) => c.key === clubKey);
    if (!club) {
      return { matches: [], source: 'offline', club: null };
    }

    const cacheKey = `club_matches_${club.key}`;
    const cached = readSessionCache(cacheKey) || [];
    if (!forceMore && cached.length > 0) {
      return { matches: cached, source: 'espn', club };
    }

    const collected = cached.slice();
    const seenIds = new Set(collected.map((m) => m.id));

    let usedSeasons = usedSeasonsByClub.get(club.key);
    if (!usedSeasons) {
      usedSeasons = new Set();
      usedSeasonsByClub.set(club.key, usedSeasons);
    }

    const allSeasons = club.group === 'europa'
      ? [2026, 2025, 2024, 2023, 2022, 2021]
      : [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017];
    let availableSeasons = allSeasons.filter((s) => !usedSeasons.has(s));
    if (availableSeasons.length === 0) {
      usedSeasons.clear();
      availableSeasons = allSeasons;
    }

    const seasonBatch = shuffleCopy(availableSeasons).slice(0, 3);
    seasonBatch.forEach((s) => usedSeasons.add(s));

    if (club.espnId) {
      const targetLeagues = [club.resolvedLeague || club.league, ...(club.extraLeagues || [])];
      const requests = [];

      targetLeagues.forEach((slug) => {
        const metaInfo = EXTRA_LEAGUE_LABELS[slug] || { category: club.group === 'brasil' ? 'brasil' : 'champions', label: slug };
        const leagueMeta = { slug, category: metaInfo.category, label: metaInfo.label };
        seasonBatch.forEach((season) => {
          requests.push(
            fetchJson(`${BASE_URL}/${slug}/teams/${club.espnId}/schedule?season=${season}`)
              .then((json) => ({ json, leagueMeta }))
          );
        });
      });

      const payloads = await Promise.all(requests);
      payloads.forEach(({ json, leagueMeta }) => {
        if (!json || !Array.isArray(json.events)) return;
        const leagueSeasonType = json.league && json.league.season && json.league.season.type && json.league.season.type.name;
        const skipFilter = leagueMeta.slug !== 'uefa.champions';
        json.events.forEach((ev) => {
          const parsed = parseEvent(ev, leagueMeta, leagueSeasonType, { skipCompetitionFilter: skipFilter });
          if (!parsed || seenIds.has(parsed.id)) return;
          // Em ligas europeias nacionais, mantém apenas clássicos e confrontos contra rivais/clubes grandes
          if (club.group === 'europa' && leagueMeta.slug !== 'uefa.champions') {
            if (!isEuropeanBigLeagueMatch(leagueMeta.slug, parsed.home.name, parsed.away.name)) {
              return;
            }
          }
          seenIds.add(parsed.id);
          collected.push(parsed);
        });
      });
    }

    if (collected.length > 0) {
      writeSessionCache(cacheKey, collected);
      return { matches: collected, source: 'espn', club };
    }

    // Fallback: filtra na base offline por jogos desse clube
    const fallbackMatches = (global.QualPlacar.MATCHES || [])
      .filter((m) => clubMatchesTeamName(club, m.home.name) || clubMatchesTeamName(club, m.away.name))
      .map((m) => ({ ...m, difficulty: m.difficulty || computeDifficulty(m) }));

    return {
      matches: fallbackMatches,
      source: 'offline',
      club
    };
  }

  // Pools determinísticos por faixa de dificuldade (temporadas encerradas = 100% imutáveis)
  const CHALLENGE_POOLS = {
    easy: [
      { type: 'date', slug: 'fifa.world', date: '20221218' },
      { type: 'date', slug: 'fifa.world', date: '20221214' },
      { type: 'date', slug: 'fifa.world', date: '20221213' },
      { type: 'date', slug: 'fifa.world', date: '20180715' },
      { type: 'date', slug: 'fifa.world', date: '20140713' },
      { type: 'date', slug: 'fifa.world', date: '20140708' },
      { type: 'date', slug: 'uefa.champions', date: '20250531' },
      { type: 'date', slug: 'uefa.champions', date: '20240601' },
      { type: 'date', slug: 'uefa.champions', date: '20230610' },
      { type: 'date', slug: 'uefa.champions', date: '20220528' },
      { type: 'date', slug: 'uefa.champions', date: '20210529' },
      { type: 'date', slug: 'uefa.champions', date: '20200823' },
      { type: 'date', slug: 'uefa.champions', date: '20190601' },
      { type: 'date', slug: 'conmebol.libertadores', date: '20251129' },
      { type: 'date', slug: 'conmebol.libertadores', date: '20241130' },
      { type: 'date', slug: 'conmebol.libertadores', date: '20231104' },
      { type: 'date', slug: 'conmebol.libertadores', date: '20221029' },
      { type: 'date', slug: 'conmebol.libertadores', date: '20211127' },
      { type: 'date', slug: 'conmebol.libertadores', date: '20191123' }
    ],
    medium: [
      { type: 'date', slug: 'uefa.champions', date: '20250507' },
      { type: 'date', slug: 'uefa.champions', date: '20250416' },
      { type: 'date', slug: 'uefa.champions', date: '20240508' },
      { type: 'date', slug: 'uefa.champions', date: '20240417' },
      { type: 'date', slug: 'uefa.champions', date: '20230517' },
      { type: 'date', slug: 'uefa.champions', date: '20230419' },
      { type: 'date', slug: 'uefa.champions', date: '20220504' },
      { type: 'date', slug: 'uefa.champions', date: '20200814' },
      { type: 'date', slug: 'conmebol.libertadores', date: '20241030' },
      { type: 'date', slug: 'conmebol.libertadores', date: '20240925' },
      { type: 'date', slug: 'conmebol.libertadores', date: '20231004' },
      { type: 'date', slug: 'conmebol.libertadores', date: '20220907' },
      { type: 'date', slug: 'fifa.world', date: '20221210' },
      { type: 'date', slug: 'fifa.world', date: '20221209' },
      { type: 'date', slug: 'fifa.world', date: '20221206' },
      { type: 'date', slug: 'fifa.world', date: '20180707' }
    ],
    hard: [
      { type: 'club', league: 'bra.1', seasons: [2025, 2024] },
      { type: 'club', league: 'bra.copa_do_brazil', seasons: [2025, 2024, 2023] },
      { type: 'date', slug: 'bra.1', date: '20251130' },
      { type: 'date', slug: 'bra.1', date: '20251019' },
      { type: 'date', slug: 'bra.1', date: '20241208' },
      { type: 'date', slug: 'bra.1', date: '20241026' }
    ],
    legend: [
      { type: 'club', league: 'bra.1', seasons: [2022, 2021, 2020, 2019, 2018, 2017] },
      { type: 'date', slug: 'bra.1', date: '20221113' },
      { type: 'date', slug: 'bra.1', date: '20211209' },
      { type: 'date', slug: 'bra.1', date: '20191208' },
      { type: 'date', slug: 'bra.1', date: '20181202' }
    ]
  };

  function seedToNumber(seedStr) {
    const str = String(seedStr || 'QP2026').toUpperCase();
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function generateChallengeSeed() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  const TIER_META = {
    easy: { tier: 'easy', label: 'Fácil', icon: '🟢', basePoints: 100 },
    medium: { tier: 'medium', label: 'Médio', icon: '🟡', basePoints: 200 },
    hard: { tier: 'hard', label: 'Difícil', icon: '🟠', basePoints: 300 },
    legend: { tier: 'legend', label: 'Lendário', icon: '🔴', basePoints: 500 }
  };

  async function fetchChallengeMatchForTier(tier, seedNum, usedIds) {
    const pool = CHALLENGE_POOLS[tier] || [];
    const brClubs = FEATURED_CLUBS.filter((c) => c.group === 'brasil');
    const tierOffset = tier === 'easy' ? 11 : tier === 'medium' ? 29 : tier === 'hard' ? 47 : 71;

    for (let attempt = 0; attempt < 6; attempt++) {
      const h = deterministicHash(seedNum + tierOffset * 101 + attempt * 17);
      const spec = pool[h % pool.length];
      let parsed = [];

      if (spec.type === 'date') {
        const leagueMeta = LEAGUES.find((l) => l.slug === spec.slug) || { slug: spec.slug, category: 'brasil', label: spec.slug };
        const json = await fetchJson(`${BASE_URL}/${spec.slug}/scoreboard?dates=${spec.date}`);
        if (json && Array.isArray(json.events)) {
          const leagueSeasonType = json.leagues && json.leagues[0] && json.leagues[0].season && json.leagues[0].season.type && json.leagues[0].season.type.name;
          parsed = json.events
            .map((ev) => parseEvent(ev, leagueMeta, leagueSeasonType))
            .filter(Boolean);
        }
      } else if (spec.type === 'club') {
        const club = brClubs[deterministicHash(seedNum + attempt * 31 + tierOffset) % brClubs.length];
        const season = spec.seasons[deterministicHash(seedNum + attempt * 19 + tierOffset) % spec.seasons.length];
        const metaInfo = EXTRA_LEAGUE_LABELS[spec.league] || { category: 'brasil', label: spec.league };
        const leagueMeta = { slug: spec.league, category: metaInfo.category, label: metaInfo.label };
        const json = await fetchJson(`${BASE_URL}/${spec.league}/teams/${club.espnId}/schedule?season=${season}`);
        if (json && Array.isArray(json.events)) {
          const leagueSeasonType = json.league && json.league.season && json.league.season.type && json.league.season.type.name;
          parsed = json.events
            .map((ev) => parseEvent(ev, leagueMeta, leagueSeasonType, { skipCompetitionFilter: true }))
            .filter(Boolean);
        }
      }

      parsed = parsed
        .filter((m) => !usedIds.has(m.id))
        .sort((a, b) => a.id.localeCompare(b.id));

      if (parsed.length === 0) continue;

      // Prefere partidas que naturalmente caem exatamente no tier desejado
      const exactTier = parsed.filter((m) => m.difficulty && m.difficulty.tier === tier);
      const candidates = exactTier.length > 0 ? exactTier : parsed;
      const chosen = candidates[deterministicHash(seedNum + attempt * 59 + tierOffset) % candidates.length];

      // Garante que o selo e pontuação da rodada correspondam à faixa do Desafio 4x
      const meta = TIER_META[tier];
      return {
        ...chosen,
        difficulty: {
          ...chosen.difficulty,
          tier: meta.tier,
          label: meta.label,
          icon: meta.icon,
          basePoints: meta.basePoints
        }
      };
    }

    return null;
  }

  // DESAFIO 4x: gera exatamente 4 partidas (1 Fácil, 1 Médio, 1 Difícil, 1 Lendário) a partir de um código
  async function getChallengeSet(seedStr) {
    const cleanSeed = String(seedStr || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12) || generateChallengeSeed();
    const cacheKey = `challenge_set_${cleanSeed}`;
    const cached = readSessionCache(cacheKey);
    if (cached && cached.length === 4) {
      return { seed: cleanSeed, matches: cached, source: 'espn' };
    }

    const seedNum = seedToNumber(cleanSeed);
    const tiers = ['easy', 'medium', 'hard', 'legend'];
    const usedIds = new Set();
    const results = [];

    // Busca em paralelo os 4 níveis (cada um com offset diferente para não colidir)
    const fetched = await Promise.all(
      tiers.map((tier) => fetchChallengeMatchForTier(tier, seedNum, usedIds))
    );

    fetched.forEach((m) => {
      if (m && !usedIds.has(m.id)) {
        usedIds.add(m.id);
        results.push(m);
      }
    });

    if (results.length === 4) {
      writeSessionCache(cacheKey, results);
      return { seed: cleanSeed, matches: results, source: 'espn' };
    }

    // Fallback offline determinístico (1 de cada faixa)
    const fallbackPool = (global.QualPlacar.MATCHES || [])
      .map((m) => ({ ...m, difficulty: m.difficulty || computeDifficulty(m) }))
      .sort((a, b) => a.id.localeCompare(b.id));

    const fallbackSet = [];
    const usedFallback = new Set();
    tiers.forEach((tier, idx) => {
      const avail = fallbackPool.filter((m) => !usedFallback.has(m.id));
      const exact = avail.filter((m) => m.difficulty.tier === tier);
      const list = exact.length ? exact : avail;
      const picked = list[deterministicHash(seedNum + idx * 43) % list.length];
      if (picked) {
        usedFallback.add(picked.id);
        const meta = TIER_META[tier];
        fallbackSet.push({
          ...picked,
          difficulty: {
            ...picked.difficulty,
            tier: meta.tier,
            label: meta.label,
            icon: meta.icon,
            basePoints: meta.basePoints
          }
        });
      }
    });

    return { seed: cleanSeed, matches: fallbackSet, source: 'offline' };
  }

  // Extrai artilheiros (separando disputa de pênaltis) do endpoint /summary?event=ID
  function extractScorersFromSummary(summary, match) {
    const rawHome = [];
    const rawAway = [];
    const seenHome = new Set();
    const seenAway = new Set();

    function addItem(teamId, item, homeId, awayId) {
      if (teamId === homeId && !seenHome.has(item.entry)) {
        seenHome.add(item.entry);
        rawHome.push(item);
      } else if (teamId === awayId && !seenAway.has(item.entry)) {
        seenAway.add(item.entry);
        rawAway.push(item);
      }
    }

    const headerComp = summary && summary.header && summary.header.competitions && summary.header.competitions[0];
    const competitors = (headerComp && headerComp.competitors) || [];
    const homeComp = competitors.find((c) => c.homeAway === 'home');
    const awayComp = competitors.find((c) => c.homeAway === 'away');
    const homeId = (homeComp && homeComp.team && String(homeComp.team.id)) || match.homeTeamId || '';
    const awayId = (awayComp && awayComp.team && String(awayComp.team.id)) || match.awayTeamId || '';
    const hasShootout = Boolean(homeComp && awayComp && (homeComp.shootoutScore != null || awayComp.shootoutScore != null));
    const shootoutScore = hasShootout
      ? { home: parseInt(homeComp.shootoutScore, 10) || 0, away: parseInt(awayComp.shootoutScore, 10) || 0 }
      : null;

    // 1) Tenta header.competitions[0].details
    const details = (headerComp && Array.isArray(headerComp.details)) ? headerComp.details : [];
    details.forEach((d) => {
      if (!d || !d.scoringPlay) return;
      const athlete = (d.participants && d.participants[0] && d.participants[0].athlete) ||
        (d.athletesInvolved && d.athletesInvolved[0]);
      const name = (athlete && (athlete.displayName || athlete.shortName)) || 'Gol';
      const clock = d.clock && d.clock.displayValue
        ? ` (${d.clock.displayValue}${d.ownGoal ? ' contra' : d.penaltyKick ? ' pên.' : ''})`
        : '';
      const entry = `${name}${clock}`;
      const teamId = d.team && String(d.team.id);
      addItem(teamId, {
        entry,
        cleanName: name,
        isShootout: Boolean(d.shootout),
        isPenalty: Boolean(d.penaltyKick)
      }, homeId, awayId);
    });

    // 2) Se vazio, extrai de summary.keyEvents
    if (rawHome.length === 0 && rawAway.length === 0 && Array.isArray(summary && summary.keyEvents)) {
      summary.keyEvents.forEach((ev) => {
        if (!ev || !ev.scoringPlay) return;
        const typeText = ((ev.type && ev.type.text) || '').toLowerCase();
        const isShootout = Boolean(ev.shootout) || typeText.includes('shootout') || (ev.period && ev.period.number === 5);

        const participant = ev.participants && ev.participants[0];
        const athlete = participant && participant.athlete;
        const name = (athlete && (athlete.displayName || athlete.shortName)) || 'Gol';
        const isOwn = ev.ownGoal || typeText.includes('own goal');
        const isPen = ev.penaltyKick || typeText.includes('penalty');
        const clockVal = ev.clock && ev.clock.displayValue;
        const clock = clockVal ? ` (${clockVal}${isOwn ? ' contra' : isPen ? ' pên.' : ''})` : '';
        const entry = `${name}${clock}`;
        const teamId = ev.team && String(ev.team.id);
        addItem(teamId, {
          entry,
          cleanName: name,
          isShootout,
          isPenalty: isPen
        }, homeId, awayId);
      });
    }

    const split = splitMatchAndShootoutScorers(rawHome, rawAway, match.homeScore || 0, match.awayScore || 0, hasShootout);
    return {
      scorers: split.scorers,
      shootoutScorers: split.shootoutScorers,
      shootoutScore
    };
  }

  // Enriquece uma partida vinda do /schedule buscando /summary?event=ID (e /scoreboard como fallback)
  async function enrichMatchDetails(match) {
    if (!match || match.source !== 'espn') return match;
    const totalGoals = (match.homeScore || 0) + (match.awayScore || 0);
    if (totalGoals === 0) return match;

    const existingScorers = (match.scorers && match.scorers.home ? match.scorers.home.length : 0) +
      (match.scorers && match.scorers.away ? match.scorers.away.length : 0);
    if (existingScorers > 0) return match;

    if (!match.leagueSlug || !match.eventId) return match;

    // 1) Busca direta pelo eventId via /summary (sem problema de fuso horário!)
    const summaryCacheKey = `summary_${match.leagueSlug}_${match.eventId}`;
    let summary = memoryCache.get(summaryCacheKey);
    if (!summary) {
      summary = await fetchJson(`${BASE_URL}/${match.leagueSlug}/summary?event=${match.eventId}`);
      if (summary) memoryCache.set(summaryCacheKey, summary);
    }

    if (summary) {
      const extracted = extractScorersFromSummary(summary, match);
      if (extracted.scorers.home.length + extracted.scorers.away.length > 0) {
        match.scorers = extracted.scorers;
      }
      if (extracted.shootoutScorers.home.length + extracted.shootoutScorers.away.length > 0) {
        match.shootoutScorers = extracted.shootoutScorers;
      }
      if (extracted.shootoutScore) {
        match.shootoutScore = extracted.shootoutScore;
      }

      const venue = summary.gameInfo && summary.gameInfo.venue;
      if (venue && venue.fullName && (!match.stadium || match.stadium === 'Estádio não informado')) {
        const parts = [venue.fullName, venue.address && venue.address.city].filter(Boolean);
        match.stadium = parts.join(', ');
      }

      const att = summary.gameInfo && summary.gameInfo.attendance;
      if (att && match.dateBR && match.fact && !match.fact.includes('público')) {
        match.fact = `Partida oficial de ${match.competition} disputada em ${match.dateBR} com público de ${Number(att).toLocaleString('pt-BR')} torcedores.`;
      }
    }

    // 2) Fallback: se ainda não encontrou artilheiros, tenta /scoreboard na data de Brasília
    if ((match.scorers.home.length + match.scorers.away.length) === 0 && match.ymd) {
      const dayCacheKey = `day_raw_${match.leagueSlug}_${match.ymd}`;
      let json = memoryCache.get(dayCacheKey);
      if (!json) {
        json = await fetchJson(`${BASE_URL}/${match.leagueSlug}/scoreboard?dates=${match.ymd}`);
        if (json) memoryCache.set(dayCacheKey, json);
      }

      if (json && Array.isArray(json.events)) {
        const ev = json.events.find((e) => String(e.id) === String(match.eventId));
        if (ev) {
          const metaInfo = EXTRA_LEAGUE_LABELS[match.leagueSlug] || { category: match.category, label: match.competition };
          const leagueMeta = { slug: match.leagueSlug, category: metaInfo.category, label: metaInfo.label };
          const leagueSeasonType = json.leagues && json.leagues[0] && json.leagues[0].season && json.leagues[0].season.type && json.leagues[0].season.type.name;
          const full = parseEvent(ev, leagueMeta, leagueSeasonType, { skipCompetitionFilter: true });
          if (full && (full.scorers.home.length + full.scorers.away.length) > 0) {
            match.scorers = full.scorers;
          }
        }
      }
    }

    return match;
  }

  global.QualPlacar = global.QualPlacar || {};
  global.QualPlacar.Api = {
    getDailyMatch,
    getMatchesByCategory,
    getFeaturedClubs,
    getMatchesForClub,
    getChallengeSet,
    generateChallengeSeed,
    enrichMatchDetails,
    computeDifficulty,
    clearCache,
    LEAGUES,
    FEATURED_CLUBS
  };
})(window);
