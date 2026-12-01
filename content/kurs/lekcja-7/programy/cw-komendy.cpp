#include <iostream>
#include <string>
using namespace std;

int main()
{
    string komenda;
    cout << "Komenda: ";
    cin >> komenda;

    // Wczytuj komendy, aż gracz wpisze „koniec”:
    //  „idz”  → „Idziesz dalej.”
    //  „atak” → „Atakujesz!”
    //  inna   → „Nieznana komenda: …”
    // Na końcu wypisz „Do zobaczenia!”.

    return 0;
}
