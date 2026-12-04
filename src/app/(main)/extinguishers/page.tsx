
'use client';
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from 'next/navigation'
import React, { useState, Suspense } from "react";
import { PlusCircle, MoreHorizontal, FlameKindling, Wind, Droplets, SprayCan, QrCode, ScanLine, Search, TestTube, Beaker } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { extinguishers, inspections, users } from "@/lib/data";
import type { InspectionStatus, ExtinguisherType } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusVariant: Record<InspectionStatus, "default" | "secondary" | "destructive" | "outline" | "success" | "overdue"> = {
  Passed: "success",
  Failed: "destructive",
  Due: "secondary",
  Overdue: "overdue",
};

const rowStatusClass: Record<InspectionStatus, string> = {
    Passed: "",
    Failed: "bg-destructive/10 hover:bg-destructive/20",
    Overdue: "bg-destructive/10 hover:bg-destructive/20",
    Due: "bg-secondary/80 hover:bg-secondary",
}

const ExtinguisherTypeIcon = ({ type }: { type: ExtinguisherType }) => {
  const icons: Record<ExtinguisherType, React.ElementType> = {
    'CO2': Wind,
    'Powder': SprayCan,
    'Water': Droplets,
    'Wet Chemical': TestTube,
    'Foam': Beaker,
  };
  const Icon = icons[type] || FlameKindling;
  return <Icon className="h-5 w-5" />;
};


function ExtinguishersContent() {
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const statusFilter = searchParams.get('status');
  const technicianFilter = searchParams.get('technician');

  let filteredExtinguishers = extinguishers;

  if (technicianFilter) {
    filteredExtinguishers = filteredExtinguishers.filter(ext =>
      inspections.some(i => i.extinguisher_id === ext.extinguisher_id && i.technician_uid === technicianFilter)
    );
  }

  if (statusFilter && statusFilter !== 'all') {
    filteredExtinguishers = filteredExtinguishers.filter(extinguisher => {
      return extinguisher.status === statusFilter;
    });
  }

  if (searchQuery) {
    filteredExtinguishers = filteredExtinguishers.filter(extinguisher => {
        const query = searchQuery.toLowerCase();
        return (
            extinguisher.extinguisher_id.toLowerCase().includes(query) ||
            extinguisher.location.toLowerCase().includes(query) ||
            extinguisher.status.toLowerCase().includes(query)
        );
    });
  }

  const technician = technicianFilter ? users.find(u => u.uid === technicianFilter) : null;
  const description = technician 
    ? `Manage extinguishers assigned to ${technician.name}.` 
    : "Manage your fire extinguishers and view their status.";
  const filterText = statusFilter && statusFilter !== 'all' ? `(Filtered by: ${statusFilter})` : '';

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Extinguishers</h1>
        <div className="ml-auto flex items-center gap-2">
            <Button size="sm" variant="outline" className="h-8 gap-1" asChild>
                <Link href="/scan">
                    <ScanLine className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                        Scan
                    </span>
                </Link>
            </Button>
          <Button size="sm" className="h-8 gap-1" asChild>
            <Link href="/extinguishers/new">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Add Extinguisher
                </span>
            </Link>
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Extinguisher Registry</CardTitle>
              <CardDescription>
                {description} {filterText}
              </CardDescription>
            </div>
             <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search by ID, location, or status..."
                    className="pl-8 sm:w-[300px] md:w-[200px] lg:w-[300px]"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="hidden w-[100px] sm:table-cell">
                  <span className="sr-only">Image</span>
                </TableHead>
                <TableHead>Identifier</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Last Inspected</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExtinguishers.map((extinguisher) => (
                <TableRow key={extinguisher.extinguisher_id} className={cn(rowStatusClass[extinguisher.status])}>
                  <TableCell className="hidden sm:table-cell">
                    <Image
                      alt="Extinguisher image"
                      className="aspect-square rounded-md object-cover"
                      height="64"
                      src={extinguisher.photo_url}
                      width="64"
                      data-ai-hint="extinguisher photo"
                    />
                  </TableCell>
                  <TableCell className="font-medium">
                    {extinguisher.extinguisher_id}
                    <div className="text-sm text-muted-foreground">{extinguisher.location}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <ExtinguisherTypeIcon type={extinguisher.type} />
                      <span>{extinguisher.type}</span>
                    </div>
                  </TableCell>
                  <TableCell>{extinguisher.capacity}</TableCell>
                  <TableCell>
                    {extinguisher.last_inspection_date}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[extinguisher.status]}>
                      {extinguisher.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          aria-haspopup="true"
                          size="icon"
                          variant="ghost"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/inspections/${extinguisher.extinguisher_id}`}>Inspect</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/extinguishers/${extinguisher.extinguisher_id}/qr`}>Show QR Code</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">
                          Decommission
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter>
          <div className="text-xs text-muted-foreground">
            Showing <strong>{filteredExtinguishers.length}</strong> of <strong>{extinguishers.length}</strong>{" "}
            extinguishers
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function ExtinguishersPage() {
  return (
    <Suspense fallback={<div className="p-4">Loading...</div>}>
      <ExtinguishersContent />
    </Suspense>
  );
}
