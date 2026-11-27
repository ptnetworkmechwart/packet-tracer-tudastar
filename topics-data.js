/* ==========================================================================
   Packet Tracer Tudástár — Tananyag és Cisco IOS Parancs Adatbázis
   Évfolyamok: 10. (üres), 11. (4 témakör), 12. (üres), 13. (6 témakör)
   ========================================================================== */

window.PT_DATA = {
  grades: [
    { id: 10, label: "10. évfolyam" },
    { id: 11, label: "11. évfolyam" },
    { id: 12, label: "12. évfolyam" },
    { id: 13, label: "13. évfolyam" }
  ],

  topicsByGrade: {
    10: [],

    /* ======================================================================
       11. ÉVFOLYAM (DHCPv4, DHCPv6, VLAN, Native VLAN)
       ====================================================================== */
    11: [
      /* --------------------------------------------------------------------
         11 / 01. DHCPv4
         -------------------------------------------------------------------- */
      {
        id: "dhcpv4",
        num: "01",
        category: "Címkiosztás (IPv4)",
        title: "DHCPv4 (Router, Szerver és ip helper-address)",
        subtitle: "Dinamikus IPv4 címkiosztás Cisco routerrel, dedikált szerverrel és DHCP Relay ügynökkel",
        lead: "A DHCPv4 a DORA folyamat (Discover, Offer, Request, Acknowledge) segítségével automatikusan oszt IP-címet, maszkot, alapértelmezett átjárót és DNS-szervert. Ha a DHCP-szerver másik alhálózaton van, a router LAN interfészén az `ip helper-address` parancs továbbítja a broadcast kéréseket unicastként.",
        keyRules: [
          { label: "DORA folyamat", val: "Discover (Broadcast) → Offer → Request (Broadcast) → Ack" },
          { label: "Kizárt címek", val: "ip dhcp excluded-address <kezdő-IP> [vég-IP] (globális módban!)" },
          { label: "Router mint DHCP", val: "ip dhcp pool <NÉV> → network, default-router, dns-server" },
          { label: "Távoli DHCP szerver", val: "LAN interfészen: ip helper-address <DHCP-Szerver-IP>" }
        ],
        simulatorType: "dhcpv4",
        comparisonTable: {
          title: "DHCPv4 üzemmódok összehasonlítása Packet Tracerben",
          headers: ["Megoldás", "Hol van a Pool?", "Mikor használjuk?", "Kulcsparancs a Routeren"],
          rows: [
            [
              "<strong>1. Router mint DHCP szerver</strong>",
              "Magán a Cisco routeren (IOS)",
              "Kisebb hálózatban vagy fióktelepen, ahol nincs külön szerver",
              "<code>ip dhcp excluded-address ...</code><br><code>ip dhcp pool LAN10</code>"
            ],
            [
              "<strong>2. Helyi Server-PT</strong>",
              "Server-PT (Services → DHCP)",
              "Ha a szerver és a PC-k <strong>ugyanabban</strong> az alhálózatban / VLAN-ban vannak",
              "Nincs extra router parancs (switch továbbítja a broadcastot)"
            ],
            [
              "<strong>3. Távoli Server-PT + Relay</strong>",
              "Központi Server-PT másik alhálózatban",
              "Több alhálózat / több VLAN kiszolgálása egyetlen központi szerverről",
              "A PC-k felőli interfészen:<br><code>ip helper-address 192.168.99.10</code>"
            ]
          ]
        },
        cliBlocks: [
          {
            title: "1. eset: Cisco Router mint DHCPv4 kiszolgáló",
            device: "R1",
            desc: "A 192.168.10.0/24 hálózat kiszolgálása. Az első 9 címet (.1–.9) kizárjuk, hogy az átjáró (.1) és fix eszközök ne kapjanak ütköző címet.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { comment: "! 1. Kizárt tartomány megadása GLOBÁLIS módban (NEM a pool-on belül!)" },
              { prompt: "R1(config)#", cmd: "ip dhcp excluded-address 192.168.10.1 192.168.10.9" },
              { prompt: "R1(config)#", cmd: "ip dhcp excluded-address 192.168.10.254" },
              { comment: "! 2. DHCP Pool létrehozása és paraméterezése" },
              { prompt: "R1(config)#", cmd: "ip dhcp pool LAN_10_POOL" },
              { prompt: "R1(dhcp-config)#", cmd: "network 192.168.10.0 255.255.255.0" },
              { prompt: "R1(dhcp-config)#", cmd: "default-router 192.168.10.1" },
              { prompt: "R1(dhcp-config)#", cmd: "dns-server 8.8.8.8" },
              { prompt: "R1(dhcp-config)#", cmd: "domain-name iskola.local" },
              { prompt: "R1(dhcp-config)#", cmd: "end" },
              { comment: "! Ellenőrzés: kiosztott IP-címek megtekintése" },
              { prompt: "R1#", cmd: "show ip dhcp binding" },
              { prompt: "R1#", cmd: "show ip dhcp pool" }
            ]
          },
          {
            title: "2. eset: Dedikált DHCP Szerver (192.168.99.10) + ip helper-address",
            device: "R1",
            desc: "A PC-k a G0/0 (192.168.10.0/24) oldalon vannak, a Server-PT pedig a G0/1 (192.168.99.0/24) hálózaton. A helper-address mindig a KLIENSEK felé néző interfészre kerül!",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { comment: "! Szerver oldali interfész" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/1" },
              { prompt: "R1(config-if)#", cmd: "ip address 192.168.99.1 255.255.255.0" },
              { prompt: "R1(config-if)#", cmd: "no shutdown" },
              { prompt: "R1(config-if)#", cmd: "exit" },
              { comment: "! Kliens (PC) oldali LAN interfész + DHCP Relay (ip helper-address)" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/0" },
              { prompt: "R1(config-if)#", cmd: "ip address 192.168.10.1 255.255.255.0" },
              { prompt: "R1(config-if)#", cmd: "ip helper-address 192.168.99.10" },
              { prompt: "R1(config-if)#", cmd: "no shutdown" },
              { prompt: "R1(config-if)#", cmd: "end" }
            ]
          },
          {
            title: "3. eset: Router-on-a-Stick (Több VLAN) + ip helper-address alinterfészen",
            device: "R1",
            desc: "Ha VLAN-ok vannak, minden egyes kliens alinterfészre külön fel kell tenni az `ip helper-address` parancsot.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/0.10" },
              { prompt: "R1(config-subif)#", cmd: "encapsulation dot1Q 10" },
              { prompt: "R1(config-subif)#", cmd: "ip address 192.168.10.1 255.255.255.0" },
              { prompt: "R1(config-subif)#", cmd: "ip helper-address 192.168.99.10" },
              { prompt: "R1(config-subif)#", cmd: "exit" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/0.20" },
              { prompt: "R1(config-subif)#", cmd: "encapsulation dot1Q 20" },
              { prompt: "R1(config-subif)#", cmd: "ip address 192.168.20.1 255.255.255.0" },
              { prompt: "R1(config-subif)#", cmd: "ip helper-address 192.168.99.10" },
              { prompt: "R1(config-subif)#", cmd: "end" }
            ]
          }
        ],
        tips: [
          {
            ok: false,
            title: "Server-PT beállítása Packet Tracerben (ne hagyd ki!)",
            text: "A Server-PT-n: `Services → DHCP → Service: ON`. A meglévő `serverPool` mellett hozz létre új poolt (pl. `LAN10`), írd be a `Default Gateway` (`192.168.10.1`), `Start IP Address` (`192.168.10.10`), `Subnet Mask` értékeket, majd az **Add** (nem a Save!) gombbal add hozzá!"
          },
          {
            ok: true,
            title: "Melyik interfészre kerül az `ip helper-address`?",
            text: "Soha nem a szerver felé néző lábra, hanem mindig **arra a LAN interfészre (vagy alinterfészre), ahonnan a PC-k DHCP Discover broadcast üzenete beérkezik**!"
          }
        ]
      },

      /* --------------------------------------------------------------------
         11 / 02. DHCPv6
         -------------------------------------------------------------------- */
      {
        id: "dhcpv6",
        num: "02",
        category: "Címkiosztás (IPv6)",
        title: "DHCPv6 (Stateless, Stateful, Szerver és Relay)",
        subtitle: "Dinamikus IPv6 konfiguráció routerrel, dedikált DHCPv6 szerverrel és Relay ügynökkel",
        lead: "IPv6-ban a kliens először Router Solicitation / Advertisement (RS/RA) üzenettel tájékozódik. Az RA üzenet jelzőbitjei (`O-flag` vagy `M-flag`) döntik el, hogy a gép Stateless DHCPv6-ot (csak DNS/domain) vagy Stateful DHCPv6-ot (teljes IPv6-cím + DNS) használ. Távoli szervernél itt az `ipv6 dhcp relay destination` parancs a `ip helper-address` megfelelője.",
        keyRules: [
          { label: "Kötelező 0. lépés", val: "ipv6 unicast-routing (enélkül nincs RA üzenet!)" },
          { label: "Stateless DHCPv6", val: "SLAAC ad IP-t + DHCPv6 ad DNS-t → ipv6 nd other-config-flag" },
          { label: "Stateful DHCPv6", val: "DHCPv6 ad IP-t is → ipv6 nd managed-config-flag" },
          { label: "Távoli DHCPv6 Relay", val: "LAN interfészen: ipv6 dhcp relay destination <Szerver-IPv6>" }
        ],
        simulatorType: "dhcpv6",
        comparisonTable: {
          title: "SLAAC vs. Stateless DHCPv6 vs. Stateful DHCPv6",
          headers: ["Mód", "RA Jelzőbitek", "Honnan jön az IPv6-cím?", "Honnan jön a DNS / Domain?", "Interfész parancs"],
          rows: [
            [
              "<strong>Csak SLAAC</strong> (Alap)",
              "<code>M=0, O=0</code>",
              "Router RA üzenet előtagjából",
              "Nincs (kézzel kell beírni)",
              "<em>(Alapértelmezett)</em>"
            ],
            [
              "<strong>Stateless DHCPv6</strong>",
              "<code>M=0, O=1</code>",
              "Router RA üzenetből (SLAAC)",
              "DHCPv6 szervertől",
              "<code>ipv6 nd other-config-flag</code>"
            ],
            [
              "<strong>Stateful DHCPv6</strong>",
              "<code>M=1</code>",
              "<strong>DHCPv6 szervertől</strong> (<code>address prefix</code>)",
              "DHCPv6 szervertől",
              "<code>ipv6 nd managed-config-flag</code>"
            ]
          ]
        },
        cliBlocks: [
          {
            title: "1A. Router mint Stateless DHCPv6 szerver (SLAAC IP + DHCPv6 DNS)",
            device: "R1",
            desc: "A PC maga generálja az IPv6-címét a 2001:db8:acad:1::/64 előtagból, de a DNS-szervert és domain nevet a DHCPv6 poolból kéri le.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { comment: "! Kötelező bekapcsolni az IPv6 irányítást!" },
              { prompt: "R1(config)#", cmd: "ipv6 unicast-routing" },
              { prompt: "R1(config)#", cmd: "ipv6 dhcp pool IPV6_STATELESS" },
              { prompt: "R1(config-dhcpv6)#", cmd: "dns-server 2001:4860:4860::8888" },
              { prompt: "R1(config-dhcpv6)#", cmd: "domain-name iskola.local" },
              { prompt: "R1(config-dhcpv6)#", cmd: "exit" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/0" },
              { prompt: "R1(config-if)#", cmd: "ipv6 address fe80::1 link-local" },
              { prompt: "R1(config-if)#", cmd: "ipv6 address 2001:db8:acad:1::1/64" },
              { comment: "! O-flag = 1 beállítása és a pool hozzárendelése az interfészhez" },
              { prompt: "R1(config-if)#", cmd: "ipv6 nd other-config-flag" },
              { prompt: "R1(config-if)#", cmd: "ipv6 dhcp server IPV6_STATELESS" },
              { prompt: "R1(config-if)#", cmd: "no shutdown" },
              { prompt: "R1(config-if)#", cmd: "end" }
            ]
          },
          {
            title: "1B. Router mint Stateful DHCPv6 szerver (Teljes IPv6 címkiosztás)",
            device: "R1",
            desc: "A router tartja nyilván a kiosztott címeket (`show ipv6 dhcp binding`). A PC-n az IP Configuration részen válaszd az Auto Config opciót!",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "ipv6 unicast-routing" },
              { prompt: "R1(config)#", cmd: "ipv6 dhcp pool IPV6_STATEFUL" },
              { prompt: "R1(config-dhcpv6)#", cmd: "address prefix 2001:db8:acad:1::/64" },
              { prompt: "R1(config-dhcpv6)#", cmd: "dns-server 2001:4860:4860::8888" },
              { prompt: "R1(config-dhcpv6)#", cmd: "domain-name iskola.local" },
              { prompt: "R1(config-dhcpv6)#", cmd: "exit" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/0" },
              { prompt: "R1(config-if)#", cmd: "ipv6 address fe80::1 link-local" },
              { prompt: "R1(config-if)#", cmd: "ipv6 address 2001:db8:acad:1::1/64" },
              { comment: "! M-flag = 1 + SLAAC letiltása a prefixen (hogy csak DHCPv6 címet vegyen fel)" },
              { prompt: "R1(config-if)#", cmd: "ipv6 nd managed-config-flag" },
              { prompt: "R1(config-if)#", cmd: "ipv6 nd prefix default no-autoconfig" },
              { prompt: "R1(config-if)#", cmd: "ipv6 dhcp server IPV6_STATEFUL" },
              { prompt: "R1(config-if)#", cmd: "no shutdown" },
              { prompt: "R1(config-if)#", cmd: "end" },
              { prompt: "R1#", cmd: "show ipv6 dhcp pool" },
              { prompt: "R1#", cmd: "show ipv6 dhcp binding" }
            ]
          },
          {
            title: "2. Dedikált DHCPv6 Szerver (2001:db8:acad:99::10) + DHCPv6 Relay",
            device: "R1",
            desc: "Az `ip helper-address` IPv6-os párja az `ipv6 dhcp relay destination`. A kliens oldali G0/0 interfészre állítjuk be!",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "ipv6 unicast-routing" },
              { comment: "! Szerver oldali interfész (G0/1)" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/1" },
              { prompt: "R1(config-if)#", cmd: "ipv6 address fe80::1 link-local" },
              { prompt: "R1(config-if)#", cmd: "ipv6 address 2001:db8:acad:99::1/64" },
              { prompt: "R1(config-if)#", cmd: "no shutdown" },
              { prompt: "R1(config-if)#", cmd: "exit" },
              { comment: "! Kliens (PC) oldali LAN interfész (G0/0) + Relay továbbítás a szerverre" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/0" },
              { prompt: "R1(config-if)#", cmd: "ipv6 address fe80::1 link-local" },
              { prompt: "R1(config-if)#", cmd: "ipv6 address 2001:db8:acad:1::1/64" },
              { prompt: "R1(config-if)#", cmd: "ipv6 nd managed-config-flag" },
              { prompt: "R1(config-if)#", cmd: "ipv6 nd prefix default no-autoconfig" },
              { prompt: "R1(config-if)#", cmd: "ipv6 dhcp relay destination 2001:db8:acad:99::10 gigabitEthernet 0/1" },
              { prompt: "R1(config-if)#", cmd: "no shutdown" },
              { prompt: "R1(config-if)#", cmd: "end" }
            ]
          }
        ],
        tips: [
          {
            ok: false,
            title: "Miért nem ad alapértelmezett átjárót a DHCPv6 szerver?",
            text: "A DHCPv4-gyel ellentétben a DHCPv6-ban **nincs `default-router` parancs**! A kliens az alapértelmezett átjárót (a router Link-Local címét, pl. `FE80::1`) mindig a router **RA (Router Advertisement)** üzenetéből tanulja meg."
          },
          {
            ok: true,
            title: "IPv6 Multicast címek, amiket érdemes tudni",
            text: "`FF02::1` = Minden IPv6 csomópont | `FF02::2` = Minden IPv6 router (ide megy a Router Solicitation) | `FF02::1:2` = Minden DHCPv6 szerver és Relay ügynök (ide megy a Solicit üzenet)."
          }
        ]
      },

      /* --------------------------------------------------------------------
         11 / 03. VLAN témakör
         -------------------------------------------------------------------- */
      {
        id: "vlan",
        num: "03",
        category: "Kapcsolt hálózatok (L2)",
        title: "VLAN-ok és 802.1Q Trunking",
        subtitle: "Virtuális helyi hálózatok létrehozása, Access portok és switchek közötti Trunk",
        lead: "A VLAN (Virtual LAN) egy fizikai switchen belül hoz létre egymástól logikailag elszigetelt szórási tartományokat (broadcast domain). A végberendezések `access` portra csatlakoznak, míg a switchek közötti `trunk` vonal IEEE 802.1Q címkével (4 bájtos VLAN Tag) különbözteti meg az egyes VLAN-ok kereteit.",
        keyRules: [
          { label: "Normál VLAN tartomány", val: "1 – 1005 (1002–1005 fenntartott; vlan.dat tárolja)" },
          { label: "Végponti port (PC)", val: "switchport mode access + switchport access vlan <ID>" },
          { label: "Switchek közötti vonal", val: "switchport mode trunk (IEEE 802.1Q címkézés)" },
          { label: "VLAN-ok közti forgalom", val: "Csak Layer 3 eszközzel (Router-on-a-Stick vagy L3 Switch)" }
        ],
        simulatorType: "vlan",
        comparisonTable: {
          title: "Switchport üzemmódok összehasonlítása",
          headers: ["Port típus", "Mi csatlakozik rá?", "802.1Q Címke (Tag)", "Hány VLAN forgalmát viszi?", "IOS Parancs"],
          rows: [
            [
              "<strong>Access port</strong>",
              "PC, nyomtató, szerver, IP telefon",
              "Címkézetlen (Untagged) a PC felé",
              "Csak <strong>1 adat VLAN</strong> (+ opcionális <code>voice vlan</code>)",
              "<code>switchport mode access</code><br><code>switchport access vlan 10</code>"
            ],
            [
              "<strong>Trunk port</strong>",
              "Másik Switch vagy Router (RoAS)",
              "<strong>802.1Q címkézett</strong> (kivéve a Native VLAN-t)",
              "<strong>Több VLAN</strong> egyszerre (alapból 1–1005)",
              "<code>switchport mode trunk</code><br><code>switchport trunk allowed vlan 10,20</code>"
            ]
          ]
        },
        cliBlocks: [
          {
            title: "1. VLAN-ok létrehozása és Access portok kiosztása",
            device: "SW1",
            desc: "Létrehozzuk a 10-es (DIAKOK) és 20-as (TANAROK) VLAN-okat, majd porttartományokkal (`interface range`) kiosztjuk őket.",
            lines: [
              { prompt: "SW1#", cmd: "configure terminal" },
              { comment: "! 1. VLAN-ok létrehozása és elnevezése a VLAN adatbázisban" },
              { prompt: "SW1(config)#", cmd: "vlan 10" },
              { prompt: "SW1(config-vlan)#", cmd: "name DIAKOK" },
              { prompt: "SW1(config-vlan)#", cmd: "vlan 20" },
              { prompt: "SW1(config-vlan)#", cmd: "name TANAROK" },
              { prompt: "SW1(config-vlan)#", cmd: "exit" },
              { comment: "! 2. Access portok hozzárendelése (Fa0/1–10 -> VLAN 10, Fa0/11–20 -> VLAN 20)" },
              { prompt: "SW1(config)#", cmd: "interface range fastEthernet 0/1 - 10" },
              { prompt: "SW1(config-if-range)#", cmd: "switchport mode access" },
              { prompt: "SW1(config-if-range)#", cmd: "switchport access vlan 10" },
              { prompt: "SW1(config-if-range)#", cmd: "exit" },
              { prompt: "SW1(config)#", cmd: "interface range fastEthernet 0/11 - 20" },
              { prompt: "SW1(config-if-range)#", cmd: "switchport mode access" },
              { prompt: "SW1(config-if-range)#", cmd: "switchport access vlan 20" },
              { prompt: "SW1(config-if-range)#", cmd: "end" }
            ]
          },
          {
            title: "2. 802.1Q Trunk beállítása két switch között + Ellenőrzés",
            device: "SW1 & SW2",
            desc: "A G0/1 összekötő portot mindkét switchen fix `trunk` módba tesszük, és korlátozzuk az engedélyezett VLAN-okat.",
            lines: [
              { prompt: "SW1#", cmd: "configure terminal" },
              { prompt: "SW1(config)#", cmd: "interface gigabitEthernet 0/1" },
              { prompt: "SW1(config-if)#", cmd: "switchport mode trunk" },
              { prompt: "SW1(config-if)#", cmd: "switchport trunk allowed vlan 10,20" },
              { prompt: "SW1(config-if)#", cmd: "end" },
              { comment: "! Ellenőrző parancsok:" },
              { prompt: "SW1#", cmd: "show vlan brief" },
              { prompt: "SW1#", cmd: "show interfaces trunk" },
              { prompt: "SW1#", cmd: "show interfaces fastEthernet 0/1 switchport" }
            ]
          },
          {
            title: "3. Kiegészítés: Router-on-a-Stick (Ha a VLAN-oknak látniuk kell egymást)",
            device: "R1",
            desc: "A switch R1 felé néző portja is `switchport mode trunk`! A routeren alinterfészek végzik a VLAN-ok közötti irányítást.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/0" },
              { prompt: "R1(config-if)#", cmd: "no shutdown" },
              { prompt: "R1(config-if)#", cmd: "interface gigabitEthernet 0/0.10" },
              { prompt: "R1(config-subif)#", cmd: "encapsulation dot1Q 10" },
              { prompt: "R1(config-subif)#", cmd: "ip address 192.168.10.1 255.255.255.0" },
              { prompt: "R1(config-subif)#", cmd: "interface gigabitEthernet 0/0.20" },
              { prompt: "R1(config-subif)#", cmd: "encapsulation dot1Q 20" },
              { prompt: "R1(config-subif)#", cmd: "ip address 192.168.20.1 255.255.255.0" },
              { prompt: "R1(config-subif)#", cmd: "end" }
            ]
          }
        ],
        tips: [
          {
            ok: false,
            title: "VLAN törlésekor hová kerülnek a portok?",
            text: "Ha törölsz egy VLAN-t (`no vlan 10`), a hozzá rendelt portok **NEM kerülnek vissza VLAN 1-be**, hanem inaktív („árva”, `inactive`) állapotba kerülnek mindaddig, amíg át nem teszed őket egy létező VLAN-ba!"
          },
          {
            ok: true,
            title: "Miért kell mindkét switchen létrehozni a VLAN-okat?",
            text: "Ha SW1 és SW2 között egy harmadik köztes switch (SW-Core) van trunk vonallal, a továbbított VLAN-oknak a köztes switch `vlan.dat` adatbázisában is létezniük kell, különben a switch eldobja a keretet!"
          }
        ]
      },

      /* --------------------------------------------------------------------
         11 / 04. Native VLAN
         -------------------------------------------------------------------- */
      {
        id: "native-vlan",
        num: "04",
        category: "Kapcsolt hálózatok (L2)",
        title: "Native VLAN (Jelöletlen Trunk forgalom & Biztonság)",
        subtitle: "A 802.1Q Native VLAN működése, átállítása és a Native VLAN Mismatch javítása",
        lead: "Az IEEE 802.1Q trunk vonalon egyetlen kitüntetett VLAN keretei címke nélkül (untagged) közlekednek: ez a Native VLAN (gyárilag a VLAN 1). Biztonsági okokból (VLAN hopping megelőzése) a Native VLAN-t mindig át kell állítani egy dedikált, végpontok által nem használt VLAN-ra (pl. VLAN 99), és a trunk mindkét végén pontosan meg kell egyeznie!",
        keyRules: [
          { label: "Gyári alapértelmezés", val: "VLAN 1 (ugyanaz, mint a gyári menedzsment/access VLAN)" },
          { label: "802.1Q keretkezelés", val: "A Native VLAN keretei CÍMKE NÉLKÜL (untagged) mennek a trunkön" },
          { label: "Átállító parancs", val: "switchport trunk native vlan <ID> (mindkét oldalon!)" },
          { label: "DTP kikapcsolása", val: "switchport nonegotiate (trunk egyezkedés tiltása)" }
        ],
        simulatorType: "nativevlan",
        comparisonTable: {
          title: "Normál VLAN vs. Native VLAN viselkedése 802.1Q Trunk vonalon",
          headers: ["Jellemző", "Normál Adat VLAN (pl. VLAN 10, 20)", "Native VLAN (pl. VLAN 99)"],
          rows: [
            [
              "<strong>Keret a Trunk kábelen</strong>",
              "Kap egy 4 bájtos <strong>802.1Q fejlécet</strong> (<code>VID=10</code> vagy <code>VID=20</code>)",
              "<strong>Címkézetlen (Untagged)</strong> marad eredeti Ethernet keretként"
            ],
            [
              "<strong>Fogadó switch viselkedése</strong>",
              "Beolvassa és leveszi a 802.1Q címkét, majd továbbítja az adott VLAN-ba",
              "Minden címke nélkül érkező keretet automatikusan a <strong>saját Native VLAN-jába</strong> sorol!"
            ],
            [
              "<strong>Mi történik eltéréskor (Mismatch)?</strong>",
              "Ha nincs engedélyezve az <code>allowed vlan</code> listán, eldobódik",
              "<code>%CDP-4-NATIVE_VLAN_MISMATCH</code> hiba + VLAN-ok közti forgalomszivárgás / STP blokkolás!"
            ]
          ]
        },
        cliBlocks: [
          {
            title: "1. Dedikált Native VLAN (99) beállítása SW1 és SW2 között",
            device: "SW1 & SW2",
            desc: "Mindkét switchen létrehozzuk a 99-es VLAN-t (egyetlen PC-t sem teszünk bele!), és beállítjuk a trunk porton Native VLAN-nak.",
            lines: [
              { prompt: "SW1#", cmd: "configure terminal" },
              { comment: "! 1. A dedikált Native VLAN létrehozása az adatbázisban" },
              { prompt: "SW1(config)#", cmd: "vlan 99" },
              { prompt: "SW1(config-vlan)#", cmd: "name NATIVE_TRUNK" },
              { prompt: "SW1(config-vlan)#", cmd: "exit" },
              { comment: "! 2. Trunk port beállítása + Native VLAN 99 + DTP kikapcsolása" },
              { prompt: "SW1(config)#", cmd: "interface gigabitEthernet 0/1" },
              { prompt: "SW1(config-if)#", cmd: "switchport mode trunk" },
              { prompt: "SW1(config-if)#", cmd: "switchport trunk native vlan 99" },
              { prompt: "SW1(config-if)#", cmd: "switchport trunk allowed vlan 10,20,99" },
              { prompt: "SW1(config-if)#", cmd: "switchport nonegotiate" },
              { prompt: "SW1(config-if)#", cmd: "end" },
              { comment: "! UGYANEZEKET a parancsokat SW2 G0/1 interfészén is ki kell adni!" },
              { prompt: "SW1#", cmd: "show interfaces trunk" }
            ]
          },
          {
            title: "2. Router-on-a-Stick + Native VLAN alinterfész (Fontos kiegészítés!)",
            device: "R1",
            desc: "Ha Router-on-a-Stick topológiában a switch trunk portján Native VLAN 99 van, a router alinterfészén a `native` kulcsszó jelöli a címkézetlen VLAN-t!",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/0.99" },
              { comment: "! Figyeld a 'native' kulcsszót a parancs végén:" },
              { prompt: "R1(config-subif)#", cmd: "encapsulation dot1Q 99 native" },
              { prompt: "R1(config-subif)#", cmd: "ip address 192.168.99.1 255.255.255.0" },
              { prompt: "R1(config-subif)#", cmd: "end" }
            ]
          }
        ],
        tips: [
          {
            ok: false,
            title: "Ne felejtsd ki a Native VLAN-t az `allowed vlan` listából!",
            text: "Ha kiadod a `switchport trunk allowed vlan 10,20` parancsot, miközben a Native VLAN a `99`, egyes feladatokban (pl. menedzsment vagy RoAS teszt) a 99-es forgalom levágódik. Mindig add hozzá: `switchport trunk allowed vlan 10,20,99`!"
          },
          {
            ok: true,
            title: "Hogyan találod meg gyorsan a Native VLAN Mismatch hibát?",
            text: "Add ki mindkét switchen a `show interfaces trunk` parancsot, és nézd meg a **`Native vlan`** oszlopot! Ha az egyiken `99`, a másikon `1` áll, azonnal látszik az eltérés."
          }
        ]
      }
    ],

    12: [],

    /* ======================================================================
       13. ÉVFOLYAM (Mind a 6 témakör)
       ====================================================================== */
    13: [
      /* --------------------------------------------------------------------
         13 / 01. ACLs - Standard + Extended
         -------------------------------------------------------------------- */
      {
        id: "acl-std-ext",
        num: "01",
        category: "Forgalomszűrés",
        title: "ACLs – Standard + Extended",
        subtitle: "Standard és kiterjesztett hozzáférési listák",
        lead: "Az Access Control List (ACL) felülről lefelé értékeli ki a csomagokat a router interfészén (`in` vagy `out` irányban). Az első illeszkedő szabály azonnal dönt, minden ACL végén pedig egy láthatatlan `deny any` eldobja a nem illeszkedő csomagokat.",
        keyRules: [
          { label: "Standard ACL", val: "1–99 (1300–1999) • Csak Forrás IP • Célhoz közel helyezzük" },
          { label: "Extended ACL", val: "100–199 (2000–2699) • Forrás, Cél, Protokoll, Port • Forráshoz közel" },
          { label: "Wildcard maszk", val: "0 = egyeznie kell | 255 = bármi lehet (255.255.255.255 − maszk)" },
          { label: "Interfészre kötés", val: "ip access-group <szám/név> <in | out>" }
        ],
        simulatorType: "acl",
        hasWildcardCalc: true,
        comparisonTable: {
          title: "Standard vs. Extended ACL összehasonlítás",
          headers: ["Szempont", "Standard ACL", "Extended ACL"],
          rows: [
            ["Számtartomány", "<code>1–99</code>, <code>1300–1999</code> vagy nevesített", "<code>100–199</code>, <code>2000–2699</code> vagy nevesített"],
            ["Mit vizsgál?", "Kizárólag a <strong>Forrás IPv4-címet</strong>", "Forrás IP, Cél IP, Protokoll (<code>tcp</code>, <code>udp</code>, <code>icmp</code>, <code>ip</code>) és Port (<code>eq 80</code>, <code>443</code>, <code>21</code>)"],
            ["Elhelyezés", "A <strong>célhoz (destination) legközelebbi</strong> routerre", "A <strong>forráshoz (source) legközelebbi</strong> routerre"],
            ["Rövidítések", "<code>host 192.168.10.10</code> (= <code>0.0.0.0</code>)<br><code>any</code> (= <code>0.0.0.0 255.255.255.255</code>)", "Ugyanaz + port operátorok: <code>eq</code>, <code>neq</code>, <code>gt</code>, <code>lt</code>, <code>range</code>"]
          ]
        },
        cliBlocks: [
          {
            title: "1A. Számozott Standard ACL (Célhoz közeli routeren – R2)",
            device: "R2",
            desc: "Engedélyezi a 192.168.10.0/24 hálózatot, letiltja a 192.168.20.0/24 hálózatot a 192.168.30.0/24 LAN felé (G0/0 out).",
            lines: [
              { prompt: "R2#", cmd: "configure terminal" },
              { prompt: "R2(config)#", cmd: "access-list 10 permit 192.168.10.0 0.0.0.255" },
              { prompt: "R2(config)#", cmd: "access-list 10 deny 192.168.20.0 0.0.0.255" },
              { prompt: "R2(config)#", cmd: "access-list 10 permit any" },
              { prompt: "R2(config)#", cmd: "interface gigabitEthernet 0/0" },
              { prompt: "R2(config-if)#", cmd: "ip access-group 10 out" },
              { prompt: "R2(config-if)#", cmd: "end" }
            ]
          },
          {
            title: "1B. Nevesített (Named) Standard ACL",
            device: "R2",
            desc: "Nevesített mód: egyedi sorok sorszám alapján törölhetők vagy beszúrhatók.",
            lines: [
              { prompt: "R2#", cmd: "configure terminal" },
              { prompt: "R2(config)#", cmd: "ip access-list standard SZERVER_VEDELEM" },
              { prompt: "R2(config-std-nacl)#", cmd: "permit host 192.168.10.10" },
              { prompt: "R2(config-std-nacl)#", cmd: "deny 192.168.20.0 0.0.0.255" },
              { prompt: "R2(config-std-nacl)#", cmd: "permit any" },
              { prompt: "R2(config-std-nacl)#", cmd: "exit" },
              { prompt: "R2(config)#", cmd: "interface gigabitEthernet 0/0" },
              { prompt: "R2(config-if)#", cmd: "ip access-group SZERVER_VEDELEM out" },
              { prompt: "R2(config-if)#", cmd: "end" }
            ]
          },
          {
            title: "2A. Számozott Extended ACL (Forráshoz közeli routeren – R1)",
            device: "R1",
            desc: "A 192.168.10.0/24 hálózatból engedi a HTTP (80) és HTTPS (443) forgalmat a 192.168.30.100 szerverre, tiltja az FTP-t (21), minden mást átenged.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "access-list 100 permit tcp 192.168.10.0 0.0.0.255 host 192.168.30.100 eq 80" },
              { prompt: "R1(config)#", cmd: "access-list 100 permit tcp 192.168.10.0 0.0.0.255 host 192.168.30.100 eq 443" },
              { prompt: "R1(config)#", cmd: "access-list 100 deny tcp 192.168.10.0 0.0.0.255 host 192.168.30.100 eq 21" },
              { prompt: "R1(config)#", cmd: "access-list 100 deny icmp 192.168.20.0 0.0.0.255 host 192.168.30.100 echo" },
              { prompt: "R1(config)#", cmd: "access-list 100 permit ip any any" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/0" },
              { prompt: "R1(config-if)#", cmd: "ip access-group 100 in" },
              { prompt: "R1(config-if)#", cmd: "end" }
            ]
          },
          {
            title: "2B. Nevesített Extended ACL + Ellenőrzés",
            device: "R1",
            desc: "Nevesített Extended ACL és az illeszkedési számlálók lekérdezése.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "ip access-list extended WEB_SZURO" },
              { prompt: "R1(config-ext-nacl)#", cmd: "permit tcp 192.168.10.0 0.0.0.255 host 192.168.30.100 eq www" },
              { prompt: "R1(config-ext-nacl)#", cmd: "deny tcp any host 192.168.30.100 eq ftp" },
              { prompt: "R1(config-ext-nacl)#", cmd: "permit ip any any" },
              { prompt: "R1(config-ext-nacl)#", cmd: "exit" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/0" },
              { prompt: "R1(config-if)#", cmd: "ip access-group WEB_SZURO in" },
              { prompt: "R1(config-if)#", cmd: "end" },
              { prompt: "R1#", cmd: "show access-lists" },
              { prompt: "R1#", cmd: "show ip interface gigabitEthernet 0/0" }
            ]
          }
        ],
        tips: [
          {
            ok: false,
            title: "Számozott ACL törlése",
            text: "A `no access-list 10 ...` parancs a TELJES 10-es listát törli! Egyetlen sor törléséhez lépj be így: `ip access-list standard 10`, majd `no 20`."
          },
          {
            ok: true,
            title: "1 interfész, 1 irány, 1 protokoll = 1 ACL",
            text: "Egy adott interfészen egy irányban (`in` vagy `out`) egyszerre csak egyetlen IPv4 ACL lehet érvényben."
          }
        ]
      },

      /* --------------------------------------------------------------------
         13 / 02. ACLs for VTY - Remote Access
         -------------------------------------------------------------------- */
      {
        id: "acl-vty",
        num: "02",
        category: "Eszközmenedzsment",
        title: "ACLs for VTY – Remote Access",
        subtitle: "SSH / Telnet távoli menedzsment korlátozása VTY vonalakon",
        lead: "A virtuális terminálvonalakat (`line vty 0 4`) Standard ACL-lel védjük, hogy kizárólag az engedélyezett rendszergazdai IP-ről lehessen SSH-n belépni. Itt az `ip access-group` helyett a VTY konfigurációs módban kiadott `access-class <ACL> in` parancsot használjuk.",
        keyRules: [
          { label: "Alkalmazó parancs", val: "access-class <ACL> in (line vty alatt!)" },
          { label: "VTY vonalak száma", val: "Router: line vty 0 4 | Switch: line vty 0 15" },
          { label: "Titkosított elérés", val: "transport input ssh + ip ssh version 2" },
          { label: "SSH előfeltételek", val: "hostname + ip domain-name + crypto key rsa 1024 + user" }
        ],
        simulatorType: "vty",
        comparisonTable: {
          title: "Fizikai interfész szűrés vs. VTY távoli elérés szűrés",
          headers: ["Szempont", "Fizikai interfész ACL", "VTY vonal ACL"],
          rows: [
            ["Konfigurációs mód", "<code>R1(config-if)#</code>", "<code>R1(config-line)#</code> (<code>line vty 0 4</code>)"],
            ["Parancs", "<code>ip access-group 10 in</code>", "<code>access-class 10 in</code>"],
            ["Mit véd?", "A routeren áthaladó adatforgalmat", "Magára a routerre érkező SSH / Telnet belépést"]
          ]
        },
        cliBlocks: [
          {
            title: "1. Teljes SSHv2 konfiguráció + Nevesített VTY ACL",
            device: "R1",
            desc: "Csak az Admin PC (192.168.10.5) léphet be SSH-n, a Telnet és minden más IP tiltott.",
            lines: [
              { prompt: "Router#", cmd: "configure terminal" },
              { prompt: "Router(config)#", cmd: "hostname R1" },
              { prompt: "R1(config)#", cmd: "ip domain-name labor.local" },
              { prompt: "R1(config)#", cmd: "username admin privilege 15 secret CiscoSSH123" },
              { prompt: "R1(config)#", cmd: "crypto key generate rsa general-keys modulus 1024" },
              { prompt: "R1(config)#", cmd: "ip ssh version 2" },
              { prompt: "R1(config)#", cmd: "ip access-list standard ADMIN_SSH" },
              { prompt: "R1(config-std-nacl)#", cmd: "permit host 192.168.10.5" },
              { prompt: "R1(config-std-nacl)#", cmd: "deny any" },
              { prompt: "R1(config-std-nacl)#", cmd: "exit" },
              { prompt: "R1(config)#", cmd: "line vty 0 4" },
              { prompt: "R1(config-line)#", cmd: "transport input ssh" },
              { prompt: "R1(config-line)#", cmd: "login local" },
              { prompt: "R1(config-line)#", cmd: "access-class ADMIN_SSH in" },
              { prompt: "R1(config-line)#", cmd: "end" }
            ]
          },
          {
            title: "2. Számozott VTY ACL alhálózatra + Tesztelés PC-ről",
            device: "R1",
            desc: "Teljes rendszergazdai alhálózat (192.168.10.0/24) engedélyezése.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "access-list 22 permit 192.168.10.0 0.0.0.255" },
              { prompt: "R1(config)#", cmd: "line vty 0 4" },
              { prompt: "R1(config-line)#", cmd: "access-class 22 in" },
              { prompt: "R1(config-line)#", cmd: "end" },
              { prompt: "R1#", cmd: "show access-lists" },
              { comment: "! PC Command Promptból: ssh -l admin 192.168.10.1" }
            ]
          }
        ],
        tips: [
          {
            ok: false,
            title: "RSA kulcsméret SSHv2 esetén",
            text: "Az `ip ssh version 2` parancshoz legalább 768 bites (ajánlottan `1024` bites) RSA kulcs szükséges, az alapértelmezett 512 bit nem elegendő."
          },
          {
            ok: true,
            title: "Switch VTY vonalak",
            text: "Cisco 2960 switchen 16 VTY vonal van, ezért ott mindig `line vty 0 15` alatt add ki az `access-class` parancsot."
          }
        ]
      },

      /* --------------------------------------------------------------------
         13 / 03. NAT - Static, Dynamic & PAT
         -------------------------------------------------------------------- */
      {
        id: "nat-pat",
        num: "03",
        category: "Címfordítás",
        title: "NAT – Static, Dynamic & PAT",
        subtitle: "Statikus, dinamikus címfordítás és Port Address Translation (Overload)",
        lead: "A NAT a belső privát IPv4-címeket fordítja át publikus címekre az internet felé. Minden NAT konfiguráció kötelező lépése a belső (`ip nat inside`) és a külső (`ip nat outside`) interfészek megjelölése.",
        keyRules: [
          { label: "Static NAT", val: "1:1 állandó leképezés (belső szerver publikálása)" },
          { label: "Dynamic NAT", val: "Privát IP-k → Publikus IP Pool (1:1 szabad cím erejéig)" },
          { label: "PAT (Overload)", val: "Sok privát IP → 1 publikus IP egyedi forrásportokkal" },
          { label: "Interfészek", val: "LAN: ip nat inside | WAN: ip nat outside" }
        ],
        simulatorType: "nat",
        comparisonTable: {
          title: "Cisco NAT címzési elnevezések",
          headers: ["Fogalom", "Jelentés", "Példa"],
          rows: [
            ["<strong>Inside Local</strong>", "Belső eszköz privát IP-címe a LAN-on", "<code>192.168.1.10</code>"],
            ["<strong>Inside Global</strong>", "Belső eszköz lefordított publikus IP-címe az internet felé", "<code>209.165.200.226</code>"],
            ["<strong>Outside Global</strong>", "Külső szerver valódi publikus IP-címe", "<code>8.8.8.8</code>"],
            ["<strong>Outside Local</strong>", "Külső szerver címe a LAN felől nézve", "<code>8.8.8.8</code>"]
          ]
        },
        cliBlocks: [
          {
            title: "0. Kötelező alapbeállítás (Minden NAT típushoz) – Interfészek megjelölése",
            device: "R1",
            desc: "A LAN interfész `inside`, az ISP felé néző WAN interfész `outside`.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "interface gigabitEthernet 0/0" },
              { prompt: "R1(config-if)#", cmd: "ip nat inside" },
              { prompt: "R1(config-if)#", cmd: "exit" },
              { prompt: "R1(config)#", cmd: "interface serial 0/0/0" },
              { prompt: "R1(config-if)#", cmd: "ip nat outside" },
              { prompt: "R1(config-if)#", cmd: "end" }
            ]
          },
          {
            title: "1. Static NAT (1:1 állandó fordítás)",
            device: "R1",
            desc: "A 192.168.1.100 belső szerver kívülről is elérhető a 209.165.200.230 publikus címen.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "ip nat inside source static 192.168.1.100 209.165.200.230" },
              { prompt: "R1(config)#", cmd: "end" }
            ]
          },
          {
            title: "2. Dynamic NAT (Publikus IP Pool)",
            device: "R1",
            desc: "Standard ACL jelöli ki a belső hálózatot, a NAT Pool pedig a publikus címtartományt.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "access-list 1 permit 192.168.1.0 0.0.0.255" },
              { prompt: "R1(config)#", cmd: "ip nat pool PUB_POOL 209.165.200.226 209.165.200.229 netmask 255.255.255.248" },
              { prompt: "R1(config)#", cmd: "ip nat inside source list 1 pool PUB_POOL" },
              { prompt: "R1(config)#", cmd: "end" }
            ]
          },
          {
            title: "3. PAT / NAT Overload (Interfészre vagy Poolra)",
            device: "R1",
            desc: "Az `overload` kulcsszó engedélyezi több belső gép kiengedését egyetlen publikus IP-címen portszámok alapján.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "access-list 1 permit 192.168.1.0 0.0.0.255" },
              { prompt: "R1(config)#", cmd: "ip nat inside source list 1 interface serial 0/0/0 overload" },
              { comment: "! Pool overload esetén: ip nat inside source list 1 pool PUB_POOL overload" },
              { prompt: "R1(config)#", cmd: "end" },
              { prompt: "R1#", cmd: "show ip nat translations" },
              { prompt: "R1#", cmd: "show ip nat statistics" },
              { prompt: "R1#", cmd: "clear ip nat translation *" }
            ]
          }
        ],
        tips: [
          {
            ok: false,
            title: "NAT ACL-be ne írj `permit any`-t",
            text: "A NAT ACL kizárólag a fordítandó belső privát alhálózatot tartalmazza (`192.168.1.0 0.0.0.255`)."
          },
          {
            ok: true,
            title: "Dynamic NAT vs. PAT különbség",
            text: "A parancs végén lévő `overload` kulcsszó kapcsolja be a portszám-alapú címfordítást (PAT)."
          }
        ]
      },

      /* --------------------------------------------------------------------
         13 / 04. WAN PPP - CHAP
         -------------------------------------------------------------------- */
      {
        id: "wan-ppp-chap",
        num: "04",
        category: "Soros WAN",
        title: "WAN PPP – CHAP",
        subtitle: "Point-to-Point Protocol és 3-utas MD5 CHAP hitelesítés",
        lead: "Soros (Serial) összeköttetésen az alapértelmezett HDLC helyett a PPP protokoll teszi lehetővé a CHAP hitelesítést. A 3-utas kézfogás (Challenge, Response, Success/Failure) MD5 hash-t küld, így a jelszó nem utazik nyílt szövegben.",
        keyRules: [
          { label: "Kapszulázás", val: "encapsulation ppp (mindkét router soros portján)" },
          { label: "Hitelesítés", val: "ppp authentication chap" },
          { label: "Felhasználónév", val: "username <TÁVOLI_HOSTNAME> password <KÖZÖS_JELSZÓ>" },
          { label: "Órajel (DCE)", val: "clock rate 128000 (a DCE kábeles oldalon)" }
        ],
        simulatorType: "chap",
        comparisonTable: {
          title: "PAP vs. CHAP hitelesítés",
          headers: ["Szempont", "PAP", "CHAP"],
          rows: [
            ["Lépések száma", "2-utas kézfogás", "3-utas kézfogás (Challenge → Response → Success/Failure)"],
            ["Jelszó továbbítása", "Nyílt szöveg (Plaintext)", "MD5 hash lenyomat (véletlen Challenge értékkel)"],
            ["IOS parancs", "<code>ppp authentication pap</code>", "<code>ppp authentication chap</code>"]
          ]
        },
        cliBlocks: [
          {
            title: "1. R1 konfigurációja (DCE oldal)",
            device: "R1",
            desc: "A `username` kötelezően a túloldali router pontos `hostname`-je (`R2`), közös jelszóval.",
            lines: [
              { prompt: "Router#", cmd: "configure terminal" },
              { prompt: "Router(config)#", cmd: "hostname R1" },
              { prompt: "R1(config)#", cmd: "username R2 password TitkosChap123" },
              { prompt: "R1(config)#", cmd: "interface serial 0/0/0" },
              { prompt: "R1(config-if)#", cmd: "ip address 10.1.1.1 255.255.255.252" },
              { prompt: "R1(config-if)#", cmd: "clock rate 128000" },
              { prompt: "R1(config-if)#", cmd: "encapsulation ppp" },
              { prompt: "R1(config-if)#", cmd: "ppp authentication chap" },
              { prompt: "R1(config-if)#", cmd: "no shutdown" },
              { prompt: "R1(config-if)#", cmd: "end" }
            ]
          },
          {
            title: "2. R2 konfigurációja (DTE oldal) + Ellenőrzés",
            device: "R2",
            desc: "R2 oldalán a `username` `R1`, a jelszó pedig megegyezik (`TitkosChap123`).",
            lines: [
              { prompt: "Router#", cmd: "configure terminal" },
              { prompt: "Router(config)#", cmd: "hostname R2" },
              { prompt: "R2(config)#", cmd: "username R1 password TitkosChap123" },
              { prompt: "R2(config)#", cmd: "interface serial 0/0/0" },
              { prompt: "R2(config-if)#", cmd: "ip address 10.1.1.2 255.255.255.252" },
              { prompt: "R2(config-if)#", cmd: "encapsulation ppp" },
              { prompt: "R2(config-if)#", cmd: "ppp authentication chap" },
              { prompt: "R2(config-if)#", cmd: "no shutdown" },
              { prompt: "R2(config-if)#", cmd: "end" },
              { prompt: "R2#", cmd: "show interfaces serial 0/0/0" },
              { prompt: "R2#", cmd: "debug ppp authentication" }
            ]
          }
        ],
        tips: [
          {
            ok: false,
            title: "`password` használata `secret` helyett Packet Tracerben",
            text: "Packet Tracerben CHAP-hoz mindig `username R2 password ...` formát használj, mert `secret` esetén az MD5 hash összehasonlítás több PT verzióban sikertelen."
          },
          {
            ok: true,
            title: "Ellenőrzés a `show interfaces s0/0/0` kimenetben",
            text: "Sikeres kapcsolatnál `Encapsulation PPP, LCP Open` és `Open: IPCP` látható."
          }
        ]
      },

      /* --------------------------------------------------------------------
         13 / 05. WAN GRE VPN
         -------------------------------------------------------------------- */
      {
        id: "wan-gre",
        num: "05",
        category: "Alagutazás (Tunneling)",
        title: "WAN GRE VPN",
        subtitle: "Generic Routing Encapsulation pont-pont virtuális alagút",
        lead: "A GRE (`interface Tunnel 0`) publikus szolgáltatói hálózaton keresztül épít fel virtuális pont-pont összeköttetést két telephely között. Képes privát IP-csomagokat és dinamikus routingot (pl. OSPF) átvinni, de önmagában nem titkosítja az adatokat.",
        keyRules: [
          { label: "Virtuális interfész", val: "interface Tunnel 0 (pl. 10.0.0.1/30 és 10.0.0.2/30)" },
          { label: "Végpontok", val: "tunnel source <saját WAN> + tunnel destination <távoli WAN IP>" },
          { label: "Kapszulázás", val: "20B Külső IP + 4B GRE fejléc → MTU: 1476 bájt" },
          { label: "Titkosítás", val: "Nincs (nyílt szövegű csomagolás)" }
        ],
        simulatorType: "gre",
        comparisonTable: {
          title: "GRE Tunnel paraméterek (R1 és R2)",
          headers: ["Paraméter", "R1 (HQ)", "R2 (Branch)"],
          rows: [
            ["Helyi LAN", "<code>192.168.1.0/24</code>", "<code>192.168.2.0/24</code>"],
            ["Fizikai WAN IP", "<code>209.165.200.225</code> (S0/0/0)", "<code>209.165.201.1</code> (S0/0/0)"],
            ["<code>Tunnel 0</code> IP", "<code>10.0.0.1 /30</code>", "<code>10.0.0.2 /30</code>"],
            ["<code>tunnel source</code>", "<code>serial 0/0/0</code>", "<code>serial 0/0/0</code>"],
            ["<code>tunnel destination</code>", "<code>209.165.201.1</code>", "<code>209.165.200.225</code>"]
          ]
        },
        cliBlocks: [
          {
            title: "1. R1 GRE Tunnel + Statikus irányítás az alagúton",
            device: "R1",
            desc: "A távoli privát LAN (192.168.2.0/24) elérését a túloldali Tunnel IP-re (`10.0.0.2`) irányítjuk.",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "interface tunnel 0" },
              { prompt: "R1(config-if)#", cmd: "ip address 10.0.0.1 255.255.255.252" },
              { prompt: "R1(config-if)#", cmd: "tunnel source serial 0/0/0" },
              { prompt: "R1(config-if)#", cmd: "tunnel destination 209.165.201.1" },
              { prompt: "R1(config-if)#", cmd: "tunnel mode gre ip" },
              { prompt: "R1(config-if)#", cmd: "no shutdown" },
              { prompt: "R1(config-if)#", cmd: "exit" },
              { prompt: "R1(config)#", cmd: "ip route 192.168.2.0 255.255.255.0 10.0.0.2" },
              { prompt: "R1(config)#", cmd: "end" }
            ]
          },
          {
            title: "2. R2 GRE Tunnel + Ellenőrzés",
            device: "R2",
            desc: "Tükörkép beállítás R2 oldalán.",
            lines: [
              { prompt: "R2#", cmd: "configure terminal" },
              { prompt: "R2(config)#", cmd: "interface tunnel 0" },
              { prompt: "R2(config-if)#", cmd: "ip address 10.0.0.2 255.255.255.252" },
              { prompt: "R2(config-if)#", cmd: "tunnel source serial 0/0/0" },
              { prompt: "R2(config-if)#", cmd: "tunnel destination 209.165.200.225" },
              { prompt: "R2(config-if)#", cmd: "tunnel mode gre ip" },
              { prompt: "R2(config-if)#", cmd: "no shutdown" },
              { prompt: "R2(config-if)#", cmd: "exit" },
              { prompt: "R2(config)#", cmd: "ip route 192.168.1.0 255.255.255.0 10.0.0.1" },
              { prompt: "R2(config)#", cmd: "end" },
              { prompt: "R2#", cmd: "show ip interface brief" },
              { prompt: "R2#", cmd: "show interface tunnel 0" }
            ]
          }
        ],
        tips: [
          {
            ok: false,
            title: "Recursive Routing elkerülése OSPF mellett",
            text: "Ha OSPF fut a GRE alagúton, a publikus WAN hálózatot (209.165.x.x) SOHA ne hirdesd be OSPF-be, csak a privát LAN-t és a `10.0.0.0/30` alagutat!"
          },
          {
            ok: true,
            title: "Valódi tesztelés",
            text: "A `Tunnel0` akkor is `up/up` lehet, ha a túloldal hibás. Mindig `ping 10.0.0.2` és LAN-LAN ping paranccsal ellenőrizd!"
          }
        ]
      },

      /* --------------------------------------------------------------------
         13 / 06. WAN Site-to-Site IPsec VPN
         -------------------------------------------------------------------- */
      {
        id: "wan-ipsec",
        num: "06",
        category: "Titkosított VPN",
        title: "WAN Site-to-Site IPsec VPN",
        subtitle: "Titkosított telephelyek közötti VPN (ISAKMP Phase 1 + IPsec Phase 2)",
        lead: "A Site-to-Site IPsec VPN titkosított (AES), hitelesített (Pre-Shared Key) és integritásvédett (SHA-HMAC) csatornát épít ki az interneten keresztül. Cisco 1941 routeren Packet Tracerben először engedélyezni kell a `securityk9` licencet.",
        keyRules: [
          { label: "0. Licenc (Cisco 1941)", val: "license boot module c1900 technology-package securityk9" },
          { label: "1. Érdekes forgalom", val: "Extended ACL (permit ip <Helyi-LAN> <Távoli-LAN>)" },
          { label: "2. IKE Phase 1", val: "crypto isakmp policy + crypto isakmp key" },
          { label: "3. IKE Phase 2", val: "crypto ipsec transform-set + crypto map → WAN interfészre" }
        ],
        simulatorType: "ipsec",
        comparisonTable: {
          title: "Site-to-Site IPsec konfigurációs lépések",
          headers: ["Lépés", "Feladat", "Parancs"],
          rows: [
            ["<strong>0. Licenc</strong>", "<code>crypto</code> parancsok engedélyezése 1941 routeren", "<code>license boot module c1900 technology-package securityk9</code>"],
            ["<strong>1. ACL</strong>", "Titkosítandó LAN↔LAN forgalom kijelölése", "<code>access-list 110 permit ip 192.168.1.0 0.0.0.255 192.168.2.0 0.0.0.255</code>"],
            ["<strong>2. Phase 1</strong>", "ISAKMP csatorna paraméterek + Pre-Shared Key", "<code>crypto isakmp policy 10</code> + <code>crypto isakmp key ...</code>"],
            ["<strong>3. Phase 2</strong>", "ESP algoritmusok + Crypto Map összerendelés", "<code>crypto ipsec transform-set</code> + <code>crypto map VPN-MAP 10 ipsec-isakmp</code>"],
            ["<strong>4. Interfész</strong>", "Aktiválás a WAN interfészen", "<code>crypto map VPN-MAP</code>"]
          ]
        },
        cliBlocks: [
          {
            title: "0. SecurityK9 licenc bekapcsolása (Cisco 1941 / 2900)",
            device: "R1 & R2",
            desc: "Ha a router nem ismeri fel a `crypto` kulcsszót, aktiváld a licencet, mentsd el a konfigurációt és indítsd újra!",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "license boot module c1900 technology-package securityk9" },
              { comment: "! A megerősítő kérdésre írd be: yes" },
              { prompt: "R1(config)#", cmd: "end" },
              { prompt: "R1#", cmd: "copy running-config startup-config" },
              { prompt: "R1#", cmd: "reload" }
            ]
          },
          {
            title: "1. R1 (HQ) teljes IPsec konfiguráció",
            device: "R1",
            desc: "HQ LAN: 192.168.1.0/24 | HQ WAN: 209.165.200.225 → Távoli Peer (R2): 209.165.201.1",
            lines: [
              { prompt: "R1#", cmd: "configure terminal" },
              { prompt: "R1(config)#", cmd: "access-list 110 permit ip 192.168.1.0 0.0.0.255 192.168.2.0 0.0.0.255" },
              { prompt: "R1(config)#", cmd: "crypto isakmp policy 10" },
              { prompt: "R1(config-isakmp)#", cmd: "encryption aes 256" },
              { prompt: "R1(config-isakmp)#", cmd: "hash sha" },
              { prompt: "R1(config-isakmp)#", cmd: "authentication pre-share" },
              { prompt: "R1(config-isakmp)#", cmd: "group 5" },
              { prompt: "R1(config-isakmp)#", cmd: "lifetime 86400" },
              { prompt: "R1(config-isakmp)#", cmd: "exit" },
              { prompt: "R1(config)#", cmd: "crypto isakmp key VpnTitok123 address 209.165.201.1" },
              { prompt: "R1(config)#", cmd: "crypto ipsec transform-set VPN-SET esp-aes 256 esp-sha-hmac" },
              { prompt: "R1(config)#", cmd: "crypto map VPN-MAP 10 ipsec-isakmp" },
              { prompt: "R1(config-crypto-map)#", cmd: "set peer 209.165.201.1" },
              { prompt: "R1(config-crypto-map)#", cmd: "set transform-set VPN-SET" },
              { prompt: "R1(config-crypto-map)#", cmd: "match address 110" },
              { prompt: "R1(config-crypto-map)#", cmd: "exit" },
              { prompt: "R1(config)#", cmd: "interface serial 0/0/0" },
              { prompt: "R1(config-if)#", cmd: "crypto map VPN-MAP" },
              { prompt: "R1(config-if)#", cmd: "end" }
            ]
          },
          {
            title: "2. R2 (Branch) tükörkép konfiguráció + Ellenőrzés",
            device: "R2",
            desc: "Fordított ACL (`192.168.2.0` → `192.168.1.0`) és R1 publikus WAN címe (`209.165.200.225`).",
            lines: [
              { prompt: "R2#", cmd: "configure terminal" },
              { prompt: "R2(config)#", cmd: "access-list 110 permit ip 192.168.2.0 0.0.0.255 192.168.1.0 0.0.0.255" },
              { prompt: "R2(config)#", cmd: "crypto isakmp policy 10" },
              { prompt: "R2(config-isakmp)#", cmd: "encryption aes 256" },
              { prompt: "R2(config-isakmp)#", cmd: "hash sha" },
              { prompt: "R2(config-isakmp)#", cmd: "authentication pre-share" },
              { prompt: "R2(config-isakmp)#", cmd: "group 5" },
              { prompt: "R2(config-isakmp)#", cmd: "lifetime 86400" },
              { prompt: "R2(config-isakmp)#", cmd: "exit" },
              { prompt: "R2(config)#", cmd: "crypto isakmp key VpnTitok123 address 209.165.200.225" },
              { prompt: "R2(config)#", cmd: "crypto ipsec transform-set VPN-SET esp-aes 256 esp-sha-hmac" },
              { prompt: "R2(config)#", cmd: "crypto map VPN-MAP 10 ipsec-isakmp" },
              { prompt: "R2(config-crypto-map)#", cmd: "set peer 209.165.200.225" },
              { prompt: "R2(config-crypto-map)#", cmd: "set transform-set VPN-SET" },
              { prompt: "R2(config-crypto-map)#", cmd: "match address 110" },
              { prompt: "R2(config-crypto-map)#", cmd: "exit" },
              { prompt: "R2(config)#", cmd: "interface serial 0/0/0" },
              { prompt: "R2(config-if)#", cmd: "crypto map VPN-MAP" },
              { prompt: "R2(config-if)#", cmd: "end" },
              { prompt: "R2#", cmd: "show crypto isakmp sa" },
              { prompt: "R2#", cmd: "show crypto ipsec sa" }
            ]
          }
        ],
        tips: [
          {
            ok: false,
            title: "Alagút felébresztése pinggel",
            text: "Az IPsec SA csak akkor jön létre (`QM_IDLE`), ha „érdekes forgalom” indul (pl. `ping 192.168.2.10` a HQ PC-ről)."
          },
          {
            ok: true,
            title: "HAGLE emlékeztető a Phase 1-hez",
            text: "**H**ash (`sha`), **A**uth (`pre-share`), **G**roup (`5`), **L**ifetime (`86400`), **E**ncryption (`aes 256`)."
          }
        ]
      }
    ]
  }
};
