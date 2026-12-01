#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main()
{
    string zaklecie;
    cout << "Zaklęcie: ";
    getline(cin, zaklecie);

    int samogloski = 0;
    int dlugosc = zaklecie.length();
    for (int i = 0; i < dlugosc; i++)
    {
        char z = tolower(zaklecie[i]);   // A i a liczą się tak samo
        if (z == 'a' || z == 'e' || z == 'i' || z == 'o' || z == 'u' || z == 'y')
        {
            samogloski++;
        }
    }
    cout << "Samogłoski: " << samogloski << endl;
    return 0;
}
