<!-- Convertido desde 08_Nikiforova2025_Data_Centric_AI_Adoption_Taxonomy.pdf con pymupdf4llm -->

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 

# **Responsible AI Adoption in the Public Sector: A Data-Centric Taxonomy of AI Adoption Challenges** 

|Anastasija Nikiforova<br>University of Tartu, Estonia<br>anastasija.nikiforova@ut.ee|Martin Lnenicka<br>University of Hradec<br>Kralove, Czech Republic<br>martin.lnenicka@uhk.cz|Ulf Melin<br>Linkoping<br>University, Sweden<br>ulf.melin@liu.se|David Valle-Cruz<br>UAEM, Mexico<br>davacr@uaemex.mx|
|---|---|---|---|
|Asif Gill<br>University of Technology<br>Sydney, Australia<br>asif.gill@uts.edu.au|Cesar Casiano Flores<br>University of Twente, the<br>Netherlands<br>c.a.casianoflores@utwente.nl|Emyana Sirait<br>TU Delft, The<br>Netherlands<br>e.r.e.sirait@tudelft.nl|Mariusz Luterek<br>University of Warsaw,<br>Poland<br>m.luterek@uw.edu.pl|
|Richard Mic<br>Fortin<br>rmdreyling|hael Dreyling<br>et, USA<br>@gmail.com|Barbora<br>University of Hradec K<br>barbora.tesa|Tesarova<br>ralove, Czech Republic<br>rova@uhk.cz|



**Abstract:** _Despite Artificial Intelligence (AI) transformative potential for public sector services, decision-making, and administrative efficiency, adoption remains uneven due to complex technical, organizational, and institutional challenges. Responsible AI frameworks emphasize fairness, accountability, and transparency, aligning with principles of trustworthy AI and fair AI, yet remain largely aspirational, overlooking technical and institutional realities, especially foundational data and governance. This study addresses this gap by developing a taxonomy of data-related challenges to responsible AI adoption in government. Based on a systematic review of 43 studies and 21 expert evaluations, the taxonomy identifies 13 key challenges across technological, organizational, and environmental dimensions, including poor data quality, limited AI-ready infrastructure, weak governance, misalignment in humanAI decision-making, economic and environmental sustainability concerns. Annotated with institutional pressures, the taxonomy serves as a diagnostic tool to surface “symptoms” of high-risk AI deployment and guides policymakers in building the institutional and data governance conditions necessary for responsible AI adoption._ 

**Keywords:** Artificial Intelligence, Data governance, Public Sector, Responsible AI, Technology Adoption. 

## **1. Introduction** 

Artificial Intelligence (AI) is increasingly viewed as a cornerstone of digital transformation in the public sector, with the potential to innovate service delivery, automate workflows, and enhance decision-making (Farrell et al., 2023; Hernandez Quiros et al., 2022). Yet adoption remains uneven and fraught with risks, hindered by a complex web of challenges. A critical, often underexamined barrier lies in the interdependence between AI and public sector data. As the maxim “ _garbage in, garbage out_ ” suggests, AI performance depends on high-quality, ethically sourced, and interoperable data. Yet many governments operate with siloed systems, inconsistent standards, and weak data governance, undermining privacy, fairness, explainability, and accountability (Balahur et al., 2022; Giest & Klievink, 2024; Kokina et al., 2025). In this sense, _data is the lifeblood of AI_ , and without addressing its limitations, responsible adoption remains unattainable. While AI can sometimes help alleviate data challenges, it also introduces new risks, including algorithmic opacity, ethical uncertainty, and institutional strain (Díaz-Rodríguez et al., 2023; De Bruijn et al., 2022). This interdependence gives rise to what we term _data-AI_ challenges - barriers that emerge at the intersection of AI deployment and Public Data Ecosystems (PDEs), often multidimensional, institutionally embedded, and difficult to resolve in isolation. Despite their centrality, these challenges are inconsistently defined and under-theorized, limiting both scholarly synthesis and practical guidance, especially for public administrators navigating complex implementation contexts (Farrell et al., 2023; Misuraca et al., 2020). 

_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 

While interest in AI risks and _responsible AI_ has grown substantially (Alshahrani et al., 2022; Madan & Ashok, 2023; Papagiannidis et al., 2023; Valle-Cruz et al., 2024), often framed under notions of _trustworthy AI_ and _fair AI_ , existing research tends to focus narrowly on technical, ethical, or organizational aspects. With the emerging focus on sustainability, environmental considerations associated with _sustainable AI_ and _green AI_ also start gaining attention. These debates are important, yet they consider the institutional and data governance preconditions necessary for translating such principles into practice. These studies tend to examine AI governance, transparency, or fairness in fragmented, domain-specific ways, typically without a unifying conceptual framework. This fragmentation limits theoretical synthesis and cross-case learning across the information systems and public administration research (Kuziemski & Misuraca, 2020; Zuiderwijk et al., 2021). 

A further tension exists between the normative ambitions of responsible AI frameworks and the technical realities of contemporary AI systems. Established principles, such as explainability, fairness, or human control, are often difficult or impossible to fully realize due to the complexity, opacity, and scale of modern AI models (Mikalef et al., 2025). Consequently, many frameworks that are aspirational rather than operational. Compounding this issue, the responsible AI discourse frequently underplays the foundational role of data, even though robust data ecosystems are a prerequisite for operationalizing the high-level principles outlined in the EU High-Level Expert Group’s _Ethics Guidelines for Trustworthy AI_ (2019), the OECD _AI Principles_ (2019), and UNESCO’s _Recommendation on the Ethics of AI_ (2021). 

This study takes a different stance - rather than asking _whether AI systems themselves are responsible_ , we focus on the manner of adoption, i.e., _whether public administrations are positioned to adopt AI responsibly,_ i.e., in ways that uphold legality, accountability, fairness, sustainability, and inclusion. Responsible adoption is thus framed as a governance process rather than a system property. Our contribution is therefore not an additional ethical framework, but a taxonomy of _data–AI challenges_ that systematizes the barriers shaping adoption. By identifying the institutional and data preconditions essential for responsible use, the taxonomy highlights the conditions whose absence can render AI adoption unlawful, opaque, unfair, unsustainable, or exclusionary. 

The taxonomy is grounded in a _Systematic Literature Review_ (SLR) and refined through expert validation with 21 experts. It is structured using the _Technology–Organization–Environment_ (TOE) framework and enriched by _Institutional Theory_ (DiMaggio & Powell, 1983; Currie, 2009), enabling a refined understanding of both structural and institutional dynamics shaping responsible AI adoption. Rather than offering a prescriptive model, the taxonomy serves as a flexible diagnostic tool for scholars and practitioners to analyze, compare, and prioritize challenges across public contexts. It provides a foundation for future empirical research, policy design, strategic planning. 

This study makes three contributions: (1) addresses the underexamined role of data in responsible AI adoption by developing a taxonomy; (2) integrates TOE and Institutional Theory to uncover not only structural categories but also the institutional forces sustaining these challenges; (3) provides a practical yet flexible diagnostic tool, surfacing the data–institutional preconditions whose absence can result in unlawful, opaque, unfair, unsustainable, or exclusionary AI use. 

The remainder of the paper is structured as follows: Section 2 provides the background and theoretical framing. Section 3 outlines the research methodology. Section 4 presents the taxonomy, and Section 5 discusses implications, limitations, and directions for future research. Conclusions are drawn in Section 6. 

## **2. Background** 

### **2.1. The nature of Data-AI challenges** 

The adoption of AI in government is inseparable from the condition of PDEs. We define _data–AI challenges_ as systemic frictions that arise at the intersection of AI systems and public data infrastructures. They are not only technical issues but multidimensional, socio-technical, and institutionally embedded barriers that directly shape whether AI can be adopted responsibly (Janssen et al., 2012; Veale & Brass, 2019; Tangi et al., 2025). These challenges manifest along several interrelated dimensions: 

_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 

- data availability and quality – data are often siloed, incomplete, or inconsistent, limiting training, accuracy, and fairness (Janssen et al., 2012; Balahur et al., 2022; Farrell et al., 2023); 

- governance and sharing – decentralized ownership, weak cross-agency coordination, legal ambiguity restrict lawful and effective data reuse (Dawes et al., 2016; Kuziemski & Misuraca, 2020; Lis & Otto, 2021); 

- infrastructure and interoperability – outdated IT systems, poor metadata, and low interoperability hinder data integration and scalability (Desouza et al., 2020; Neumann et al., 2024; Gill & Nikiforova, 2025); 

- human capacity and institutional culture – skills gaps, risk-averse organizational logics, and fragmented procurement constrain responsible adoption (Alshahrani et al., 2022; Campion et al., 2022; Misra et al., 2023); 

- fairness, accountability, and ethics – biased or incomplete datasets risk discrimination in sensitive domains, compounded by institutional demands for explainability, transparency, and ethical safeguards (Wirtz et al., 2019; Mehrabi et al., 2021; De Bruijn et al., 2022; Kokina et al., 2025; Díaz-Rodríguez et al., 2023). 

Together, they reflect long-standing data governance shortcomings amplified by AI’s demands for explainability, integration, and oversight. They underscore that AI adoption challenges are structural and institutional, not just technical, requiring systematic conceptualization. 

### **2.2. Theoretical framing** 

The _TOE_ framework (Tornatzky & Fleischer, 1990) provides a foundation for analyzing technological innovation adoption across three dimensions: technology, organization, and environment. The _technological_ dimension includes the internal and external infrastructure, tools, data quality, and capabilities that can enable or restrict the use of new technologies (e.g., AI). The _organizational_ dimension covers characteristics of the entity, including its size, structure, leadership, culture, human capital, and resource availability, which shape the capacity for change. These dimensions determine an organization’s readiness to take risks, invest in innovation, and manage technological change. The _environmental_ dimension encompasses external pressures such as regulatory frameworks, competition, professional norms, inter-organizational dynamics, and public policy influences, which influence organizations' technological decisions (Oliveira & Martins, 2011). While TOE is relevant in the public sector, where AI adoption depends on internal capacity and alignment with external mandates and societal expectations (endogenous and exogenous drivers of change) (Oliveira & Martins, 2011), it is limited in explaining why certain challenges endure despite available technical solutions or institutional awareness. 

Institutions are composed of regulative, normative, and cultural-cognitive elements that establish what is considered legitimate or rational behavior within an organizational field. These structures, though stable, can vary over time through processes of socialization, (re)production, and norm sedimentation (Björck, 2004). In this regard, to enhance the explanatory depth of our framework, we draw on _Institutional Theory_ (DiMaggio & Powell, 1983), which allows us to analyze how organizational behavior is shaped not only by efficiency but also by legitimacy within an institutional field. DiMaggio and Powell (1983) identify three types of institutional isomorphism that help explain the persistence and spread of practices across organizations: (1) _coercive pressures_ , which stem from formal legal, regulatory, or financial mandates (e.g., GDPR, procurement rules), (2) _normative pressures_ , which emerge from shared professional ethics and norms (e.g., fairness, transparency, public accountability, auditability), (3) _mimetic pressures_ , which refers to imitation of perceived best practices in other agencies or jurisdictions, often under conditions of uncertainty. These pressures have the potential to shape organizational decisions regarding AI adoption. Institutional Theory thus complements the TOE by helping to explain why certain barriers to AI adoption persist— not only due to structural constraints but also because of institutional dynamics such as compliance, imitation, or alignment with shared values. Together, these frameworks offer an integrated lens to identify both structural and institutional roots of data-related challenges in public sector AI adoption, informing the taxonomy, and supporting a more holistic understanding of what shapes responsible, sustainable deployment. This combined framework also guide the classification and interpretation of challenges identified through our literature review and expert evaluation (Section 3). Consistent with our abductive analytical strategy (Alvesson et al., 2022), TOE and Institutional Theory 

_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 

were not applied as predefined coding frames but used as interpretive lenses to structure the taxonomy after inductive challenge identification. 

## **3. Methodology** 

To develop a taxonomy, we followed a structured methodology combining a SLR and expert validation. This process was guided by the taxonomy development method proposed by Nickerson et al. (2013), which offers a systematic approach for identifying and organizing dimensions (characteristics) and their respective values (types or categories) within a set of conceptually related phenomena. Rather than prescribing a fixed framework, the taxonomy is designed as a flexible analytical structure to support systemic thinking about the presence, absence, and interaction of data-related challenges across public sector contexts. 

### **3.1. Systematic Literature Review** 

To ground the taxonomy in the existing body of knowledge, we conducted a SLR specifically focused on challenges at the intersection of AI and public sector data ecosystems, following the guidelines of Kitchenham et al. (2009). To this end, we queried digital libraries covered by Scopus and Clarivate Web of Science, complemented by Google Scholar, thereby ensuring a broad and peer-reviewed collection of academic literature. The search query was defined as a combination of terms " _public sector_ ", “ _data_ ” and “ _information_ ”, _AI_ , and " _challenge_ ", where the latter has been provided with synonyms. As such, the defined search string was: _TITLE-ABS-KEY(("public sector" OR “public administration”) AND ("data" OR "information") AND ("AI" OR "Artificial Intelligence")) AND ALL(challenge OR barrier OR resistance factor OR problem OR obstacle)._ The former part of the search string was applied to Title, Abstract and Keywords, whereas the latter, concerning challenges, was applied to all text. This strategy was used to ensure that our corpus consists of articles, where AI and public sector are the primary research objects mentioned in the title, abstract and keywords. In contrast, challenges surrounding this topic may be mentioned in the text, not mandatory being the central object of research, but an implication or observation made during research. Only Englishlanguage journal articles, conference papers, book chapters, and short surveys and letters published between 2010 and 2024 were considered. 

This resulted in 272 papers in Scopus and 46 in Web of Science (as of September 2024). After deduplication, two reviewers screened the titles and abstracts of all 213 papers against pre-defined inclusion and exclusion criteria, focusing on relevance to AI in the public sector, data-related challenges. Discrepancies were resolved through discussion or consultation with a third reviewer, leading to the elimination of 164 papers outside the study's scope. Subsequently, full texts were retrieved and subjected to a more detailed assessment of their contributions to understanding data challenges in AI-driven ecosystems. Again, disagreements were resolved through consensus or third-party arbitration, resulting in a final sample of 43 papers for further in-depth analysis (Fig. 1) (the list of selected papers is available on Zenodo - https://doi.org/10.5281/zenodo.15613840). 

_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 



**Figure 1. PRISMA of the conducted SLR.** 

The analysis of these 43 papers followed the _taxonomy development method_ proposed by Nickerson et al. (2013), employing an inductive -empirical-to-conceptual- approach. This involved iterative cycles of data extraction, concept identification, and taxonomy refinement. Specifically, for each paper, relevant passages discussing data-related challenges were extracted and coded. These codes were grouped into higher-level concepts, which were further refined and organized into a hierarchical taxonomy. This resulted in a structured taxonomy capturing the most prominent, recurring, and theoretically significant categories of data-AI challenges reported in the literature. 

To ensure completeness, consistency, and validity, the taxonomy development followed a structured, iterative process. This included (1) defining the _meta-characteristic_ - challenges to AI adoption in the public sector, (2) identifying the intended _end users -_ policymakers, public sector organizations, researchers, (3) selecting the approach to guide classification - _empirical-to-conceptual_ . _Dimensions_ , i.e., broad categories of challenges and their respective _characteristics_ (i.e., specific sub-types) were defined iteratively. _Stopping conditions_ were based on (a) mutual exclusivity, i.e., each challenge clearly belongs to one category, (b) collective exhaustiveness, i.e., no major challenges remain unclassified, and (c) expert validation, i.e., no new dimensions emerged from literature or expert feedback. The resulting taxonomy was then _evaluated_ by experts to assess for duplication, ambiguity, or overly broad categories, ensuring each entry was well-defined and practically relevant. 

### **3.2. Expert validation and refinement** 

To validate and refine the preliminary list, we performed _a multi-expert evaluation_ . Expert selection employed a purposive sampling strategy, designed to identify individuals possessing expertise directly relevant to the study's objectives. We targeted individuals with demonstrable proficiency in data management or AI within the context of the public sector, coupled with substantial knowledge in the second domain. Experts were required to hold a minimum of a master’s degree in a discipline, such as Information Systems, Public Administration, Business and Management, or Social Sciences, and demonstrate a minimum of five years of professional experience in a related field. To mitigate potential local biases and ensure the generalizability of findings across digital governance contexts, the sample encompassed experts from a range of countries, including those exhibiting varying levels of digital government maturity. 

Considering the exploratory nature of this task with the need to capture diverse insights and ensure the robustness of the initial taxonomy, we targeted 15 to 25 participants. This range aligns with recommendations in the literature, which suggest 10–20 participants for such studies (Hsu & Sandford, 2007). After approaching over 30 identified candidates, 21 agreed to participate, forming our expert panel. The expert panel represented a diverse range of 

_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 

expertise with backgrounds in Computer Science (Information Systems, Database Systems, Software Engineering), Public Administration (Governance of Urban Technologies and Sustainability, Public Policy), and interdisciplinary fields combining these disciplines, based in Europe, e.g., Austria, Czech Republic, Estonia, Germany, Netherlands, Poland, Spain, Sweden but also Americas, e.g., Brazil, Mexico or United States. The panel included academics holding positions from Junior Research Fellow to Full Professor, holding concurrent or prior professional roles in the public sectors, including data analysts, IT consultants, system analysts/designers, and managers of data centers and ICT programs within government organizations. Their expertise spanned various aspects of the data roles and data lifecycle. Several experts had direct experience with AI adoption in public services, data initiatives, and the governance of PDEs, ensuring a multifaceted perspective on the data challenges associated with AI in the public sector. We asked experts to assess the list qualitatively, providing comments: (1) to improve or reformulate specific challenges; (2) to merge overlapping items; (3) for overlooked challenges; (4) on challenges considered less relevant or unsuitable. This led to the initial version of the taxonomy. 

### **3.3. Taxonomy structuring** 

Our approach follows a hybrid abductive strategy, beginning inductively with the systematic review and subsequently using TOE and Institutional Theory as sensitizing lenses to iteratively structure and interpret the taxonomy. Since we seek a comprehensive list of challenges associated with AI adoption, it is expected to include multidimensional, complex challenges with socio-political, technical, and institutional nuances. Thus, we structure the refined version of the taxonomy using the _TOE_ (Tornatzky & Fleischer, 1990) framework as the main theoretical lens to organize challenges across systemic domains, thereby facilitating more meaningful analysis of categories within it. This is informed by the conceptual discussion in Section 2.2. 

To complement the structural classification, we apply Institutional Theory (DiMaggio & Powell, 1983) as an analytical lens, identifying whether each challenge was primarily shaped by coercive, normative, or mimetic pressures. This interpretive step is carried out collaboratively among the authors to ensure consistency and theoretical alignment. The goal of this dual-theoretical integration is not only to classify the challenges structurally using TOE but also to reveal how institutional environments shape the conditions under which AI is adopted in the public sector. The final taxonomy thus presents both structural and institutional layers of analysis, offering a more comprehensive understanding of the challenges emerging in AI implementation. This approach aligns with prior information systems and public administration research that emphasizes the influence of institutional forces in technology adoption (e.g., Weerakkody et al., 2009). 

## **4. Taxonomy of Data-AI challenges to responsible AI adoption** 

This section presents the taxonomy of data-related challenges to responsible AI adoption in the public sector. The taxonomy is informed by a SLR, refined through expert validation, and structured using the TOE and Institutional Theory lenses (Section 2 and 3). 

The initial taxonomy is derived from a systematic review of 43 academic studies. 18 challenges were extracted, frequently cited in AI and public sector literature,  covering a range of interrelated issues (Table 1, with full references and descriptions in Zenodo). 

Key challenges include availability and integration of data sources (Campion et al., 2022; Wirtz et al., 2019), poor data quality and metadata standards (Misra et al., 2023; Tan, 2023), algorithm opacity (Sun & Medaglia, 2019), infrastructure constraints such as computing power and storage (Ojo et al., 2019; Alshahrani et al., 2022), weak governance and unclear accountability in data ecosystems (Pautz, 2023), human-AI misalignment and overload (Madan & Ashok, 2023), and limited data and AI literacy among staff and citizens (Neumann et al., 2024; Zuiderwijk et al., 2021). Ethical and institutional issues such as privacy risks, fairness concerns, and compliance with AI regulations feature strongly as well (Campion et al., 2022; Van Noordt et al., 2025). Several studies also highlight budgetary constraints (Sun & Medaglia, 2019). Collectively, these challenges reflect the multifaceted barriers to responsible AI adoption. 

_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 

||**Table 1. Challenges identified inthe literature.**|
|---|---|
|**Challenges**|**Short description**|
|Availability of data sources|Difficulties in identifying and accessing suitable and sufficient data for AI|
|Data integration|Fragmented, heterogeneous, and inaccessible data across systems|
|AI-ready data|Poor data quality, lack of metadata, bias, and standardization issues|
|Data algorithms|Algorithmopacity,lackof interpretability, and standardframeworks|
|Data timeliness|Outdated or infrequently updated datasets|
|Computingresources|Limited processing powerand outdatedinfrastructure|
|Data storage resources|Insufficient and outdated storage infrastructure|
|Governance and management|Lack of coordination, strategy, and governance for data and AI|
|External data sharing|Resistance to inter-agency collaboration and legal/policy barriers|
|Data interpretation|Risks of bias, discrimination, and misinterpretation of AI-generated outputs|
|Data security and privacy|Cybersecurity gaps andinsufficient privacy protection frameworks|
|Ethics and trust|Concerns around fairness, legitimacy, and social acceptance of AI|
|Accountability and transparency|Ambiguity over responsibility, explainability, and rules for AI use|
|Legal and administrative barriers|Regulatory uncertainty and risk-averse cultures in the public sector|
|Costs and financial constraints|High AI costs, unclear return on investment, and limited budgets|
|Human-AIdecision-making|Misalignment between AI logic andhumanjudgment,includinginformationoverload|



To refine the initial list, 21 domain experts reviewed these challenges. Based on expert input, several refinements were made: (1) items were merged (e.g., _Computing resources_ , _Data storage_ , and _Data integration_ were unified under _Data infrastructure_ ); (2) themes were reorganized with challenges related to _ethics, explainability_ , and _accountability_ combined under _Impacts on decision-making and use_ ; (3) new categories - _Data and AI systems, platforms, tools, and services_ , and dimensions of _economic_ and _environmental sustainability_ were added; (4) descriptions were expanded, with categories such as _AI-ready data_ now explicitly including aspects of _provenance_ , while _Stakeholders, data and AI literacy_ emphasizes _capabilities_ , _inclusion_ , and _continuous upskilling_ . Rather than removing any challenges, concerns around redundancy or generality were addressed through rewording and thematic integration. This iterative process resulted in a more coherent taxonomy of 13 challenges (Table 2, column 2 and 3). 

To structure our taxonomy and enhance analytical depth, we conducted a theoretical mapping process using TOE lenses to categorize the refined list of challenges. _Technological_ challenges include limited access to suitable data sources, outdated computing infrastructure, and rigid, non-interoperable AI systems. Poor data quality and data AIreadiness, incl. data incompleteness, bias, lack of metadata, along with the absence of algorithmic transparency or standards, further constrain responsible AI deployment in the complex public sector settings. _Organizational_ challenges involve weak governance structures, unclear responsibilities, and limited strategic planning for AI. Misalignment between human-AI decision-making, accountability gaps, and low data-AI literacy among stakeholders further hinder responsible adoption in public institutions. _Environmental_ challenges reflect external pressures that shape AI adoption in the public sector. These include resistance to inter-agency data sharing, legal and policy constraints, weak coordination mechanisms, cybersecurity vulnerabilities, and underdeveloped ethical governance. Financial sustainability is also a barrier, with high implementation costs, limited returns, and constrained public budgets, compounded by often-overlooked environmental impacts such as AI's energy consumption and carbon footprint. TOE allows for overlapping categorization, hence we introduce _cross-cutting challenges_ category, however, keep the dominant logic for simplification with challenges placed under their primary or most directly related domain. Cross-cutting challenges bridge organizational and environmental domains. They include systemic concerns around data and AI security, privacy, and ethics, such as bias, transparency, and public trust, that require both internal safeguards and compliance with external legal, cultural, and societal norms. We find these issues foundational to responsible AI that cannot be addressed in isolation from broader institutional and governance dynamics. 

_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 

||**Table **<br>|**2. Taxonomy of Data-AIchallenges to responsible AIad**<br>|**option **<br>|
|---|---|---|---|
|**TOE**<br>**dimension**|**Challenge**|**Description**|**Institutional Pressure**|
|**Technology**|Availability<br>of<br>data sources|Difficulty in identifying, accessing, and evaluating suitable and<br>sufficient data sources for AI use incl. fragmented ownership,<br>missing datasets, and unknown availability|Coercive (regulatory data mandates)<br>Normative (data quality standards)|
||Computing<br>and<br>data<br>storage<br>resources|Limited computing power and storage capacities, outdated<br>infrastructure,<br>insufficient<br>scalability<br>to<br>support<br>AI<br>deployment, and frequent upgrade requirements|Coercive (funding/regulation on IT<br>standards)<br>Normative (industry best practices)|
||Data<br>and<br>AI<br>systems,<br>platforms,<br>tools,<br>and services|Challenges in acquiring, developing, and maintaining modern,<br>interoperable systems and services tailored for AI use, incl.<br>system rigidity, vendor lock-in, and lack of modular tools|Mimetic<br>(following<br>successful<br>vendors/peers)<br>Normative (technical standards)|
||AI-ready data|Poor data quality (e.g., inconsistency, incompleteness), lack of<br>metadata and provenance, absence of standard formats, bias in<br>data, and challenges with entity reconciliation|Normative (professional data ethics)<br>Coercive (data compliance laws)|
||Algorithm<br>transparency and<br>standardization|<br>Opacity of algorithms, lack of standard design principles or<br>benchmarking frameworks, inability to process unstructured<br>data, and concerns around misuse and fairness|Coercive<br>(regulations<br>on<br>transparency), Normative (ethical<br>algorithm design), Mimetic (peer<br>benchmarking)|
|**Organization**|Governance<br>and<br>management<br>of<br>data, AI systems,<br>and PDEs|Weak internal coordination, unclear process responsibilities,<br>and lack of sustainable strategies for long-term AI governance|<br>Coercive<br>(internal<br>compliance)<br>Normative (organizational culture)<br>Mimetic (benchmarking governance<br>models)|
||Actions<br>and<br>interactions<br>between humans,<br>data, and AI|Misalignment between human judgment and machine logic,<br>challenges in human-in-the-loop systems, and information<br>overload|Normative<br>(professional<br>roles/values)<br>Mimetic (adopting best practices)|
||Impacts<br>on<br>decision-making<br>and use|Uncertainty over the fairness, accuracy, or reliability of AI-<br>generated decisions, accountability gaps in decision support|Coercive (accountability laws)<br>Normative (organizational ethics)<br>Mimetic (following peer policies)|
||Stakeholders,<br>data,<br>and<br>AI<br>literacy|Lack of awareness, knowledge, and technical competence<br>among public officials and other stakeholders involved in AI<br>use|Normative (professional education<br>standards)<br>Coercive (training mandates)|
|**Environment**|Data collaboration<br>and exchange|Resistance<br>to<br>inter-organizational<br>data<br>sharing,<br>poor<br>coordination between agencies, misalignment of goals or<br>expectations, and legal or policy barriers|Coercive<br>(legal<br>data<br>sharing<br>mandates)<br>Normative (sector norms)<br>Mimetic (peer collaboration trends)|
||Data<br>and<br>AI<br>security, privacy,<br>and ethics|Inadequate cybersecurity measures, risks to citizen privacy, and<br>a lack of frameworks to ensure AI safety and ethical use|Coercive (privacy laws)<br>Normative (ethical expectations)<br>Mimetic (industry norms)|
||Economic<br>sustainability|High implementation and maintenance costs, uncertain<br>financial returns and long-term benefits, and budgetary<br>constraints for AI adoption|Coercive (budget policies)<br>Normative (financial best practices)|
||Environmental<br>sustainability|<br>Energy consumption and carbon footprint related to training<br>and operating AI models, often overlooked in public contexts|Normative<br>(environmental<br>responsibility)<br>Coercive (regulatory requirements)|
|**Cross-**<br>**cutting**<br>_(O+E)_|Data<br>and<br>AI<br>security, privacy,<br>and ethics|Challenges related to ensuring cybersecurity and protecting<br>sensitive data, alongside ethical considerations such as fairness,<br>bias mitigation, transparency, and public trust, spanning<br>internal organizational safeguards compliance with external<br>legal, social, and cultural norms|<br>Coercive (laws/regulations)<br>Normative (ethics codes)<br>Mimetic (peer standards)|
||Impacts<br>on<br>decision-making<br>and use|<br>The influence of AI technologies on organizational workflows<br>and human decision-making processes, incl. challenges of trust,<br>acceptance, and the transformation of roles|Normative (social acceptance)<br>Mimetic (organizational imitation)|
||Stakeholders, data<br>and AI literacy|<br>Gaps in knowledge, skills, and competencies regarding AI and<br>data among public officials and citizens, incl. challenges in<br>continuous training, addressing digital divides, promoting<br>inclusion, and fostering understanding of AI’s benefits and risks<br>at organizational and societal levels.|Normative (education norms)<br>Coercive (training mandates)|



_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 

In addition to TOE classification, each challenge was annotated with the dominant institutional pressures influencing its emergence or persistence: _coercive pressures_ are seen to be especially influential in shaping data availability, infrastructure, accountability, and compliance with transparency or privacy laws; _normative pressures_ are prominent in challenges related to AI readiness, decision-making, and stakeholder literacy; _mimetic pressures_ are particularly visible in the adoption of tools, governance models, and human-AI collaboration strategies. Most challenges are influenced by multiple overlapping institutional forces, emphasizing that (public sector) AI adoption is not just a technical or managerial process but an institutionally embedded transformation shaped by legitimacy concerns, external expectations, and established norms. This mapping provides clarification on why certain challenges persist despite available solutions and points to deeper reforms needed across structural and normative dimensions. The mapping was validated during expert review sessions and is presented alongside the TOE classification in the final taxonomy in Table 2. 

## **5. Discussion** 

This study presents a theory-informed taxonomy that systematically classifies the data-related challenges of AI adoption in the public sector. Grounded in the TOE and Institutional Theory, the taxonomy reveals how technical, organizational, and environmental factors interact with institutional pressures to shape implementation barriers. It moves beyond technical limitations to expose the socio-political, normative, and capacity-related dynamics at play in public AI deployments. The taxonomy is agnostic to adoption intent and applies to AI adoption in general, with its contribution to _responsible_ adoption lying in making visible the preconditions and trade-offs that determine if adoption will be lawful, accountable, fair, sustainable, and inclusive. In this sense, the taxonomy complements ongoing debates on _trustworthy AI, fair AI, and sustainable_ or _green AI_ . While these discourses articulate high-level principles, our contribution is to diagnose the institutional and data governance conditions that must be in place for such principles to be actionable in the public sector. By surfacing where these preconditions are absent, the taxonomy helps policymakers and practitioners understand why ambitions of trustworthiness, fairness, or sustainability often remain aspirational in practice. 

### **5.1. Implications for research and practice** 

This study holds _implications for research_ by advancing digital government, public administration, and IS scholarship on responsible AI through a flexible, theory-informed lens for analyzing data-related challenges across contexts. Its dual grounding in TOE and Institutional Theory supports comparative work on how technical and institutional barriers manifest and persist. Rather than a fixed roadmap, the taxonomy serves as a scaffold for systemic and context-sensitive analysis, particularly in areas of data governance. 

It also lays a foundation for empirical studies, such as case research or surveys that can assess the relative importance of these challenges across public data roles (e.g., users, producers, regulators) and settings. Furthermore, its structure supports longitudinal studies on how barriers evolve as AI maturity and institutional readiness develop, contributing to a more nuanced understanding of AI governance in the public sector. At the same time, the taxonomy also serves for comparative analysis across jurisdictions or sectors, enabling the identification of consistent patterns and critical gaps in both institutional readiness and data infrastructure concerning AI adoption. 

Beyond its role in academic classification, the framework offers a _practical_ diagnostic instrument for public administrators, helping them pinpoint systemic obstacles, prioritize interventions, and align AI initiatives with existing organizational capabilities and diverse stakeholder needs. To support this, government enterprise architecture frameworks can be leveraged to responsibly address and integrate the data challenges inherent in AI adoption within public sector processes (Kamalabai et al., 2024). 

In addition, the taxonomy encourages practitioners to move beyond purely technical solutions toward holistic strategies that embed governance, collaboration, and ethical data stewardship in the design and implementation of AI initiatives (Kuziemski & Misuraca, 2020; De Bruijn et al., 2022). 

_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 

While grounded in the public sector, many of the identified challenges (data quality, infrastructure readiness, algorithmic transparency, and sustainability) are domain-agnostic, making the taxonomy a useful reference point for organizations more broadly. 

### **5.2. Limitations** 

This study has several limitations. The SLR was limited by the quality and scope of academic literature, potentially overrepresenting conceptual contributions while underrepresenting practical implementations or unintended consequences of AI use and missing relevant grey literature and non-English studies. 

Although expert validation strengthened the findings, the taxonomy may not encompass all contextual nuances across public sector domains and national contexts. Its scope is limited to what could be captured through the literature review and expert validation, and further empirical testing is needed to generalize its applicability. 

Driven by the idea of responsible AI adoption as a governance approach rather than attributes of the AI model, the taxonomy identifies broad challenges in public sector AI adoption, influenced by institutional norms and expectations, rather than the specific normative commitments typically associated with responsible AI. Consequently, it has limited connections to common responsibility commitments, which limits its immediate use as a diagnostic tool for public administrations. Future empirical testing and refinement are needed to address these gaps. 

## **6. Conclusion** 

This study developed a taxonomy of data–AI challenges that shape governments’ ability to adopt AI responsibly. By combining the TOE with Institutional Theory, the taxonomy highlights that barriers are not simply technical but rooted in organizational capacity and institutional logics. This study makes three main contributions. Theoretically, it advances digital government and IS research by conceptualizing _data–AI challenges_ as socio-technical and institutionally embedded barriers, grounded in the TOE and Institutional Theory frameworks. Methodologically, it develops a taxonomy through a SLR and expert validation, offering a scaffold for comparative and longitudinal studies. Practically, it provides a diagnostic tool for policymakers and administrators to identify and address preconditions for adopting AI responsibly. 

In this study we reframe responsibility - rather than asking _whether AI systems are responsible by design_ , we ask _whether public administrations are positioned to adopt AI responsibly_ . This shift directs attention to data readiness, governance arrangements, and institutional accountability as preconditions for responsible adoption. More broadly, the study underscores a tension in current debates, i.e., while responsible AI frameworks articulate high-level values, they risk remaining aspirational unless connected to the realities of data ecosystems and public institutions. Our taxonomy offers one step toward bridging this gap by systematizing the practical barriers that determine whether such values can be realized in government contexts. 

Future research will build on this foundation by prioritizing challenges across data lifecycle stages and enhancing the taxonomy with a “ _responsibility overlay_ ,” mapping each challenge to responsibility commitments (e.g., privacy, accountability, fairness, sustainability, inclusion). This will provide more fine-grained guidance for policymakers and practitioners and strengthen the taxonomy’s value as a practical diagnostic tool, supporting a pragmatic approach to responsible AI adoption in the public sector. 

## **7. Acknowledgements** 

This research was (co-)funded by the Excellence project, the Faculty of Informatics and Management, University of Hradec Kralove, Czech Republic. 

_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 

## **8. References** 

Alshahrani, A., Dennehy, D., & Mäntymäki, M. (2022). An attention-based view of AI assimilation in public sector organizations: The case of Saudi Arabia. _Government Information Quarterly_ , _39_ (4), 101617. 

- <mark>Alvesson, M., Sandberg, J., & Einola, K. (2022). Reflexive design in qualitative research.</mark> _<mark>The SAGE handbook of qualitative research design</mark>_ <mark>,</mark> _<mark>2</mark>_ <mark>, 23–40.</mark> 

Balahur, A., Jenet, A., Hupont, I. T., Charisi, V., Ganesh, A., Griesinger, C. B., ... & Tolan, S. (2022). _Data quality requirements for inclusive, non-biased and trustworthy AI_ . Publications Office of the European Union, Luxembourg. 

Björck, F. (2004). Institutional theory: A new perspective for research into IS/IT security in organisations. _37th Annual Hawaii International Conference on System Sciences, 2004. Proceedings of the, 8, 70186b._ 

- Campion, A., Gasco-Hernandez, M., Jankin Mikhaylov, S., & Esteve, M. (2022). Overcoming the challenges of collaboratively adopting artificial intelligence in the public sector. _Social Science Computer Review_ , _40_ (2), 462–477. 

Currie, W. (2009). Contextualising the IT artefact: towards a wider research agenda for IS using institutional theory. _Information Technology & People_ , _22_ (1), 63–77. 

- Dawes, S. S., Vidiasova, L., & Parkhimovich, O. (2016). Planning and designing open government data programs: An ecosystem approach. _Government Information Quarterly_ , _33_ (1), 15–27. 

- De Bruijn, H., Warnier, M., & Janssen, M. (2022). The perils and pitfalls of explainable AI: Strategies for explaining algorithmic decision-making. _Government Information Quarterly_ , _39_ (2), 101666. 

- Desouza, K. C., Dawson, G. S., & Chenok, D. (2020). Designing, developing, and deploying artificial intelligence systems: Lessons from and for the public sector. _Business Horizons_ , _63_ (2), 205–213. 

- Díaz-Rodríguez, N., Del Ser, J., Coeckelbergh, M., de Prado, M. L., Herrera-Viedma, E., & Herrera, F. (2023). Connecting the dots in trustworthy Artificial Intelligence: From AI principles, ethics, and key requirements to responsible AI systems and regulation. _Information Fusion_ , _99_ , 101896. 

- DiMaggio, P. J., & Powell, W. W. (1983). The iron cage revisited: Institutional isomorphism and collective rationality in organizational fields. _American sociological review_ , _48_ (2), 147–160. 

- Farrell, E., Giubilei, M., Griciene, A., Hartog, E., Hupont Torres, I., Kotsev, A., Lobo, G., Martinez Rodriguez, E., Sandu, L., Schade, S., Strotmann, M., Tangi, L., Tolan, S., Torrecilla Salinas, C., & Ulrich, P. (2023). _Artificial Intelligence for the Public Sector_ . Publications Office of the European Union, Luxembourg. 

- Giest, S. N., & Klievink, B. (2024). More than a digital system: how AI is changing the role of bureaucrats in different organizational contexts. _Public Management Review_ , _26_ (2), 379–398. 

- Gill, A.Q. & Nikiforova, A. (2025). Towards a Data Satellite Architecture for Federated Digital Government Ecosystems: Combating Data Pollution and Enhancing Trustworthiness. _Proceedings of the CAiSE 2025 Forum,  LNBIP 557_ , 95–102. 

- Hernandez Quiros, L., Tangi, L., & Schade, S. (2022). _Artificial intelligence in the public sector_ . Publications Office of the European Union, Luxembourg. 

- Hsu, C. C., & Sandford, B. A. (2007). The Delphi technique: making sense of consensus. _Practical Assessment, Research, and Evaluation_ , _12_ (10), 1–8. 

Janssen, M., Charalabidis, Y., & Zuiderwijk, A. (2012). Benefits, adoption barriers and myths of open data and open government. _Information Systems Management_ , _29_ (4), 258–268. 

- Kamalabai, N. E., Donoghue, I., & Hannola, L. (2024). Sustainable Enterprise Architecture: A Critical Imperative for Substantiating Artificial Intelligence. In _2024 Portland International Conference on Management of Engineering and Technology (PICMET),_ pp. 1–12. 

- Kitchenham, B., Brereton, O., Budgen, D., Turner, M., Bailey, J., & Linkman, S. (2009). Systematic literature reviews in software engineering–a systematic literature review. _Information and Software Technology_ , _51_ (1), 7–15. 

- Kokina, J., Blanchette, S., Davenport, T. H., & Pachamanova, D. (2025). Challenges and opportunities for artificial intelligence in auditing: Evidence from the field. _International Journal of Accounting Information Systems, 56_ , 100734. 

- Kuziemski, M., & Misuraca, G. (2020). AI governance in the public sector: Three tales from the frontiers of automated decisionmaking in democratic settings. _Telecommunications Policy_ , _44_ (6), 101976. 

- Lis, D., & Otto, B. (2021). Towards a taxonomy of ecosystem data governance. _Proceedings of the 54th Hawaii International Conference on System Sciences_ , 6067–6076 

- Madan, R., & Ashok, M. (2023). AI adoption and diffusion in public administration: A systematic literature review and future research agenda. _Government Information Quarterly_ , _40_ (1), 101774. 

- Mehrabi, N., Morstatter, F., Saxena, N., Lerman, K., & Galstyan, A. (2021). A survey on bias and fairness in machine learning. _ACM Computing Surveys_ , _54_ (6), 1–35. 

_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

This is a pre-print version of the manuscript prepared for the Hawaii International Conference on System Sciences (HICSS 2026). It is posted here for your personal use. Not for redistribution. Digital Object Identifier (DOI) and link to the article will be added once they are assigned. 

Please cite this paper as: _Nikiforova, A., Lnenicka, M., Melin, U., Valle-Cruz, D., Gill, A., Casiano Flores, C., Sirait, E., Luterek, M., Dreyling, R. M., and Tesarova, B. (2025). Responsible AI Adoption in the Public Sector: A DataCentric Taxonomy of AI Adoption Challenges. In Proceedings of the 59th Hawaii International Conference on System Sciences_ 

- Misra, S. K., Sharma, S. K., Gupta, S., & Das, S. (2023). A framework to overcome challenges to the adoption of artificial intelligence in Indian Government Organizations. _Technological Forecasting and Social Change_ , _194_ , 122721. 

- <mark>Mikalef, P., Benlian, A., Conboy, K., & Tarafdar, M. (2025). Responsible AI starts with the artifact: Challenging the concept of responsible AI in IS research.</mark> _<mark>European Journal of Information Systems</mark>_ <mark>,</mark> _<mark>34</mark>_ <mark>(3), 407–414.</mark> 

- Misuraca, G., van Noordt, C., & Boukli, A. (2020). The use of AI in public services: Results from a preliminary mapping across the EU. _Proceedings of the 13th international conference on theory and practice of electronic governance_ ,  90–99). 

- Neumann, O., Guirguis, K., & Steiner, R. (2024). Exploring artificial intelligence adoption in public organizations: a comparative case study. _Public Management Review_ , _26_ (1), 114–141. 

- Nickerson, R. C., Varshney, U., & Muntermann, J. (2013). A method for taxonomy development and its application in information systems. _European Journal of Information Systems_ , _22_ (3), 336–359. 

- Ojo, A., Mellouli, S., & Ahmadi Zeleti, F. (2019). A realist perspective on AI-era public management. _Proceedings of the 20th Annual International Conference on Digital Government Research_ , 159–170). 

- Oliveira, T., & Martins, M. F. (2011). Literature review of information technology adoption models at firm level. _Electronic Journal of Information Systems Evaluation_ , _14_ (1), 110–121. 

- Papagiannidis, E., Enholm, I. M., Dremel, C., Mikalef, P., & Krogstie, J., (2023). Toward AI governance: Identifying best practices and potential barriers and outcomes. _Information Systems Frontiers_ , _25_ (1), 123–141. 

- Pautz, H. (2023). Policy making and artificial intelligence in Scotland. _Contemporary Social Science_ , _18_ (5), 618–636. 

- Sun, T. Q., & Medaglia, R. (2019). Mapping the challenges of artificial intelligence in the public sector: Evidence from public healthcare. _Government Information Quarterly_ , _36_ (2), 368–383. 

- Tan, E. (2023). Designing an AI compatible open government data ecosystem for public governance. _Information Polity_ , _28_ (4), 541–557. 

- Tangi, L., Müller, A. P. R., & Janssen, M. (2025). AI-augmented government transformation: Organisational transformation and the sociotechnical implications of artificial intelligence in public administrations. _Government Information Quarterly_ , _42_ (3), 102055. 

- Tornatzky, L. G., & Fleischer, M. (1990). _The processes of technological innovation_ . Lexington, MA: Lexington Books. 

- Valle-Cruz, D., García-Contreras, R., & Gil-Garcia, J. R. (2024). Exploring the negative impacts of artificial intelligence in government: the dark side of intelligent algorithms and cognitive machines. _International Review of Administrative Sciences_ , _90_ (2), 353–368. 

- Van Noordt, C., Medaglia, R., & Tangi, L. (2025). Policy initiatives for Artificial Intelligence-enabled government: An analysis of national strategies in Europe. _Public Policy and Administration_ , _40_ (2), 215–253. 

- Veale, M., & Brass, I. (2019). Administration by algorithm? Public management meets public sector machine learning. _Oxford University Press._ 

- Weerakkody, V., Janssen, M., & Dwivedi, Y. K. (2011). Transformational change and business process reengineering (BPR): Lessons from the public sector. _Government Information Quarterly_ , _28_ (3), 320–328. 

- Wirtz, B. W., Weyerer, J. C., & Geyer, C. (2019). Artificial intelligence and the public sector—applications and challenges. International _Journal of Public Administration_ , _42_ (7), 596–615. 

- Zuiderwijk, A., Chen, Y. C., & Salem, F. (2021). Implications of the use of artificial intelligence in public governance: A systematic literature review and a research agenda. _Government Information Quarterly_ , _38_ (3), 10157 

_Author pre-print – accepted for publication at the Hawaii International Conference on System Sciences (HICSS 2026)_ 

