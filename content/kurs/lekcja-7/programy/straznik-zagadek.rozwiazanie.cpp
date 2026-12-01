#include <iostream>
#include <string>
#include <cctype>
#include <iomanip>
using namespace std;

int main()
{
    const string SZYFR = "TNPL";   // hasło przesunięte o 1 literę dalej
    const int PROBY = 3;

    // 1. Imię
    string imie;
    cout << "Jak masz na imię? ";
    getline(cin, imie);
    imie[0] = toupper(imie[0]);
    int dlugoscImienia = imie.length();
    for (int i = 1; i < dlugoscImienia; i++)
    {
        imie[i] = tolower(imie[i]);
    }
    cout << "Witaj, " << imie << "!" << endl;

    // 2. Zagadka
    cout << "Odszyfruj hasło: " << SZYFR << endl;
    cout << "(każda litera jest przesunięta o 1 dalej w alfabecie)" << endl;

    // 3. Próby
    bool wygrana = false;
    int proby = 0;
    while (proby < PROBY && !wygrana)
    {
        string odpowiedz;
        cout << "Odpowiedź: ";
        cin >> odpowiedz;
        proby++;

        int dlugosc = odpowiedz.length();
        for (int i = 0; i < dlugosc; i++)
        {
            char litera = toupper(odpowiedz[i]);
            odpowiedz[i] = 'A' + (litera - 'A' + 1) % 26;
        }

        if (odpowiedz == SZYFR)
        {
            wygrana = true;
            cout << "Brama się otwiera!" << endl;
        }
        else
        {
            cout << "Źle." << endl;
        }
    }
    if (!wygrana)
    {
        cout << "Brama pozostaje zamknięta." << endl;
    }

    // 4. Tabela wyników
    int punkty = 0;
    if (wygrana)
    {
        punkty = (4 - proby) * 10;
    }
    cout << left << setw(10) << "Gracz" << right << setw(6) << "Tury"
         << setw(8) << "Punkty" << endl;
    cout << left << setw(10) << imie << right << setw(6) << proby
         << setw(8) << punkty << endl;
    return 0;
}
