#include <iostream>
#include <string>
using namespace std;

int main()
{
    string imie;
    int sila;
    int zrecznosc;
    int poziom;

    cout << "Imię bohatera: ";
    cin >> imie;
    cout << "Siła, zręczność i poziom: ";
    cin >> sila >> zrecznosc >> poziom;

    // 1. Statystyki
    int zycie = 50 + poziom * 10;
    int atak = sila * 2 + zrecznosc / 2;      // dzielenie całkowite
    int obrona = zrecznosc + poziom;
    double szansaKrytyczna = zrecznosc * 1.5; // 1.5 ma ułamek, więc wynik też

    // 2. Punkty umiejętności dzielimy po równo na 3 cechy
    int punkty = poziom * 7;
    int naCeche = punkty / 3;
    int zapas = punkty % 3;

    // 3. Ciężka zbroja: potrzebna siła i doświadczenie naraz
    bool ciezkaZbroja = sila >= 12 && poziom >= 3;

    // 4. Karta postaci
    cout << endl;
    cout << "==============================" << endl;
    cout << "        KARTA POSTACI" << endl;
    cout << "==============================" << endl;
    cout << "Imię: " << imie << endl;
    cout << "Poziom: " << poziom << endl;
    cout << "Życie (HP): " << zycie << endl;
    cout << "Atak: " << atak << endl;
    cout << "Obrona: " << obrona << endl;
    cout << "Szansa na cios krytyczny: " << szansaKrytyczna << "%" << endl;
    cout << "------------------------------" << endl;
    cout << "Punkty umiejętności: " << punkty << endl;
    cout << "Na każdą cechę: " << naCeche << endl;
    cout << "W zapasie: " << zapas << endl;
    cout << "------------------------------" << endl;
    cout << "Ciężka zbroja: " << boolalpha << ciezkaZbroja << endl;
    cout << "==============================" << endl;
    return 0;
}
