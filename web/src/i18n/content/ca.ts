import siteIndex from '@/content/site-index.json'
import type { ContentMeta } from './types'

function buildArticles(): ContentMeta['articles'] {
  const out: ContentMeta['articles'] = {}
  for (const a of siteIndex.articles) {
    out[a.slug] = { title: a.title, excerpt: a.excerpt }
  }
  return out
}

function buildAuthors(): ContentMeta['authors'] {
  const out: ContentMeta['authors'] = {}
  for (const a of siteIndex.authors ?? []) {
    out[a.slug] = { description: a.description ?? '' }
  }
  for (const article of siteIndex.articles) {
    if (article.author.description && !out[article.author.slug]?.description) {
      out[article.author.slug] = { description: article.author.description }
    }
  }
  return out
}

function buildEditorial(): ContentMeta['editorial'] {
  const out: ContentMeta['editorial'] = {}
  for (const m of siteIndex.editorialCommittee ?? []) {
    out[m.name] = { bio: m.bio }
  }
  return out
}

export const contentCa: ContentMeta = {
  brand: { subtitle: "REVISTA D'HISTÒRIA" },
  articles: buildArticles(),
  authors: buildAuthors(),
  editorial: buildEditorial(),
  issues: { 'numero-01': 'Número 1', 'numero-02': 'Número 2' },
  tags: { 'numero-01': 'Número 01', 'numero-02': 'Número 02' },
  about: {
    p1: "Ràfec és una revista d'història social i cultural nascuda al si dels Països Catalans. Sota la llum del materialisme històric, neix amb la voluntat d'obrir un espai de recerca i de pensament que entengui la història com una eina viva per explicar les transformacions de les societats humanes i els camins que han conduït fins al nostre present.",
    p2: "Les seves pàgines volen donar cabuda a tot allò que, massa sovint, ha quedat als marges del relat: la rebellia, la lluita de classes, les migracions, la història de les dones i entitats dissidents, la violència, la història cultural i les àrees perifèriques de l'imperialisme global.",
    p3: "Ràfec és, així, una invitació a pensar la història des de baix, des de la vida quotidiana i les experiències collectives, però també des de la curiositat intel·lectual i l'exigència del rigor. Una veu nova que vol dialogar amb la tradició, i alhora renovar-la.",
  },
  contact: {
    collabIntro:
      'Ràfec és un projecte obert a la recepció de propostes tant per als números monogràfics de la revista com per a les seccions independents.',
    collabProcess:
      "Les persones interessades a col·laborar poden fer-nos arribar la seva proposta escrivint a revista.rafec@gmail.com, adjuntant un document que inclogui una breu biografia acadèmica de l'autora i l'article complet.",
    collabReview:
      "Un cop rebut el text, aquest serà avaluat per un comitè corrector format per dues persones independents, que iniciarà el procés de selecció i correcció. En cas d'acceptació, en un termini aproximat de dues setmanes es farà arribar a l'autora la resolució corresponent, juntament amb les correccions i observacions pertinents.",
    collabReturn:
      "L'article haurà de ser retornat dins del termini acordat, amb les modificacions incorporades, per tal de procedir a la seva publicació definitiva.",
    styleLength:
      "Els articles han de tenir una extensió d'entre 15.000 i 20.000 caràcters (aprox. 7–10 pàgines).",
    styleHarvard: "S'utilitzarà el sistema de citació Harvard.",
    styleSources: 'Les fonts emprades han de ser acadèmiques i degudament contrastades.',
    socialIntro: 'Per consultes, propostes i missatges relacionats amb la revista.',
    instagram: 'Instagram — @revista_rafec',
    x: 'X — @Revista_Rafec',
  },
  legal: {
    notice: [
      "En compliment de la Llei 34/2002, de 11 de juliol, de serveis de la societat de la informació i de comerç electrònic, s'informa que el titular d'aquest lloc web és la revista Ràfec.",
      'Contacte: revista.rafec@gmail.com',
      "Els continguts d'aquest lloc web (textos, imatges, disseny) estan protegits per la legislació vigent en matèria de propietat intel·lectual. Queda prohibida la reproducció, distribució o comunicació pública sense autorització expressa.",
      "Ràfec no es fa responsable dels continguts de les pàgines web enllaçades des d'aquest portal.",
    ],
    privacy: [
      "Ràfec respecta la privacitat de les persones usuàries d'aquest lloc web i es compromet a protegir les dades personals que ens facilitin.",
      'Responsable del tractament: Revista Ràfec (revista.rafec@gmail.com).',
      'Finalitat: Gestionar les consultes i propostes de col·laboració rebudes per correu electrònic.',
      'Legitimació: Consentiment de la persona interessada en contactar amb nosaltres.',
      "Drets: Podeu exercir els drets d'accés, rectificació, supressió, limitació, portabilitat i oposició escrivint a revista.rafec@gmail.com.",
    ],
    cookies: [
      'Aquest lloc web utilitza galetes tècniques necessàries per al seu funcionament. No utilitzem galetes de seguiment ni publicitàries de tercers.',
      "Les galetes són petits fitxers de text que s'emmagatzemen al vostre dispositiu quan visiteu un lloc web. Serveixen per recordar preferències i millorar l'experiència de navegació.",
      "Podeu configurar el vostre navegador per rebutjar galetes, tot i que això pot afectar el funcionament d'algunes parts del lloc.",
      'Per a qualsevol consulta sobre galetes, contacteu amb revista.rafec@gmail.com.',
    ],
  },
  sections: {
    underConstruction: 'Aquesta secció està en construcció.',
    intro: {
      migracions: [
        'La secció Migracions acull investigacions que posen el desplaçament humà al centre de l\'anàlisi històrica: fluxos laborals, exilis polítics, urbanització accelerada i transformacions demogràfiques als Països Catalans i en el seu entorn mediterrani i imperial.',
        'Des d\'una perspectiva materialista i des de baix, els textos exploren com les condicions econòmiques, les polítiques estatals i les xarxes comunitàries configuren experiències migratòries sovint invisibilitzades pels relats oficials. Aquí trobareu treballs que connecten el territori amb el món, el camp amb la ciutat i el passat recent amb les lluites socials del present.',
      ],
      'historia-dones-dissidencies': [
        'Aquesta secció reuneix articles que interpel·len les narratives dominants des del gènere i des de la dissidència política, cultural o religiosa. La història de les dones i de les col·lectivitats marginades no es presenta com un apèndix, sinó com un eix imprescindible per comprendre el bandolerisme, les revoltes, les pràctiques culturals o les formes de resistència quotidiana.',
        'Els estudis publiquen mirades que qüestionen el cànon historiogràfic i posen en valor veus, cossos i experiències habitualment relegades als marges del relat. És un espai per repensar qui apareix —i qui desapareix— quan escriurem la història social i cultural.',
      ],
      'historia-cultural': [
        'La història cultural, tal com la concep Ràfec, no es redueix a una suma d\'obres i estils: és el terreny on es produeixen, es reprodueixen i es disputen les relacions de poder. Cinema, literatura, simbolisme, rituals festius i pràctiques del dia a dia apareixen aquí com camps d\'anàlisi on conflueixen classe, gènere, imperi i memòria col·lectiva.',
        'Aquesta secció ofereix lectures crítiques que connecten el significat amb el context social, l\'economia amb l\'imaginari i el passat amb les formes contemporànies de representació. Cada article convida a llegir la cultura no com a ornament, sinó com a escena viva de conflicte i sentit.',
      ],
      'periferies-imperialisme': [
        'Des de les perifèries de l\'imperialisme, els articles d\'aquesta secció examinen el colonialisme, el neocolonialisme, l\'extractivisme i la violència d\'Estat com a processos entrellaçats del capitalisme global.',
        'L\'atenció es desplaça cap a les zones considerades marginals —l\'Àfrica colonitzada, franges mediterrànies, espais rurals o comunitats oprimides— per mostrar com allà s\'articulen domini, explotació i resistència. És un espai per repensar la història des dels límits del sistema, allà on el poder es fa més visible precisament quan creu que no el veiem.',
      ],
      rebellies: [
        'Rebel·lies reuneix estudis sobre lluita de classes, moviments socials, revoltes i formes de desobediència col·lectiva en diferents contextos històrics. L\'objectiu no és idealitzar la revolta, sinó analitzar-ne les condicions materials, les aliançes possibles, les limitacions i les herències simbòliques.',
        'Des de la Catalunya baixmedieval fins a les mobilitzacions contemporànies, els textos exploren com les comunitats desposseïdes inventen estratègies de confrontació, negociació i transformació social. Una secció per entendre la política des de baix, allà on la història esdevé pràctica i no només relat.',
      ],
      violencies: [
        'La violència —estatal, estructural, simbòlica o de gènere— apareix en aquesta secció com a categoria d\'anàlisi i no com a espectacle. Els articles indaguen com s\'organitza, es legitima i s\'experiencia en la construcció de les societats modernes i contemporànies, sovint des de la perspectiva de qui la pateix.',
        'Cinema, política, treball, família o control social són alguns dels camps on es despleguen aquests estudis, amb l\'ambició d\'oferir eines crítiques per llegir el present a través del passat. Una mirada exigent sobre les formes visibles i invisibles del poder i del dany.',
      ],
      'miscel-lania': [
        'Miscel·lània és la secció oberta de la revista: acull treballs transversals que no es deixen encasellar fàcilment en una sola etiqueta metodològica o temàtica. Aquí conviuen escales d\'anàlisi diverses, perioditzacions heterogènies i enfoaments que dialoguen amb la història social, cultural i política des de punts de vista originals.',
        'És un espai per al debat historiogràfic, la prova de concepte i les indagacions que enriqueixen el projecte editorial de Ràfec amb mirades fresques i inesperades. Si una pregunta no encaixa en cap altre apartat, probablement trobarà casa aquí.',
      ],
      entrevistes: [
        'Les entrevistes de Ràfec posen veu directa a pensadores i pensadors que han renovat la manera d\'escriure i interpretar la història des de baix. Converses llargues, rigoroses i accessibles, en què es discuteixen trajectòries intel·lectuals, debats metodològics i compromisos polítics amb l\'ofici d\'historiar.',
        'Aquesta secció complementa els articles amb un format dialogat que permet aprofundir en el procés de recerca, les influències i les preguntes que orienten el treball de qui construeix coneixement crític. Una invitació a escoltar qui pensa la història mentre la fa.',
      ],
      ressenyes: [
        'A la secció Ressenyes trobareu crítiques acurades d\'obres recents —llibres, pel·lícules, debats acadèmics— que interpel·len la història social i cultural contemporània. Més enllà del judici de valor, les ressenyes de Ràfec situen cada obra en el seu context intel·lectual i polític, en diàleg amb les línies editorials de la revista.',
        'Són lectures útils per orientar-se en la producció científica i cultural del moment i per mantenir viu un espai de conversa crítica entre autores, autors i lectorat. Un punt de referència per descobrir allò que mereix ser llegit, debatut i compartit.',
      ],
    },
  },
}
