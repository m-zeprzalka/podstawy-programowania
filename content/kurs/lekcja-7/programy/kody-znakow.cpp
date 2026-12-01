#include <iostream>
using namespace std;

int main()
{
    char litera = 'A';                // znak w pojedynczym cudzysłowie
    cout << litera << " ma kod " << (int)litera << endl;

    char nastepna = litera + 1;       // char to liczba, więc można dodawać
    cout << "Następna litera: " << nastepna << endl;
    cout << "Znak o kodzie 77: " << (char)77 << endl;

    // Znaki specjalne zaczynają się od \ (backslash)
    cout << "Imię\tKlasa\tPoziom" << endl;     // \t to tabulator
    cout << "Aria\tmag\t5" << endl;
    cout << "Strażnik mówi: \"Stój!\"" << endl;  // \" to cudzysłów
    cout << "Ścieżka: C:\\gry\\loch" << endl;     // \\ to jeden backslash
    return 0;
}
