#include <iostream>
#include <string>
using namespace std;

int main()
{
    string imie = "Aria";
    // Dwa napisy w cudzysłowie to nie string, tylko zwykłe teksty.
    // Wystarczy jeden string w wyrażeniu albo jeden wspólny literał.
    string powitanie = "Witaj, bohaterze ";
    cout << powitanie + imie << endl;
    return 0;
}
